/**
 * @module src/lib/payments.ts
 * @description Live payment gateway adapters (Razorpay & Stripe) + verified session fulfillment.
 */
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { claimCouponRedemptionInTx } from "@/lib/coupons";
import { dispatchPaymentReceiptEmail } from "@/lib/payment-receipts";
import { logStructuredEvent } from "@/lib/logger";

export type PaymentGatewayMode = "razorpay" | "stripe" | "reserved-only";

export function getPaymentGatewayMode(): PaymentGatewayMode {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return "razorpay";
  }
  if (process.env.STRIPE_SECRET_KEY) {
    return "stripe";
  }
  return "reserved-only";
}

export interface GatewayOrderResult {
  provider: "razorpay" | "stripe" | "reserved";
  externalOrderId?: string;
  checkoutUrl?: string;
  razorpayKeyId?: string;
}

export async function initializeGatewayCheckout(params: {
  orderId: string;
  userId: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  amountPaise: number;
  customerEmail: string;
}): Promise<GatewayOrderResult> {
  const mode = getPaymentGatewayMode();

  if (mode === "razorpay") {
    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: params.amountPaise,
        currency: "INR",
        receipt: params.orderId,
        notes: {
          orderId: params.orderId,
          userId: params.userId,
          courseId: params.courseId,
          customerEmail: params.customerEmail,
        },
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`RAZORPAY_ORDER_FAILED: ${errTxt}`);
    }

    const rzpOrder = (await res.json()) as { id: string };
    return {
      provider: "razorpay",
      externalOrderId: rzpOrder.id,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
    };
  }

  if (mode === "stripe") {
    const stripeKey = process.env.STRIPE_SECRET_KEY!;
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
    const form = new URLSearchParams({
      mode: "payment",
      success_url: `${appUrl}/learn/${params.courseId}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/courses/${params.courseSlug}?checkout=cancelled`,
      customer_email: params.customerEmail,
      "line_items[0][price_data][currency]": "inr",
      "line_items[0][price_data][unit_amount]": String(params.amountPaise),
      "line_items[0][price_data][product_data][name]": params.courseTitle,
      "line_items[0][quantity]": "1",
      "metadata[orderId]": params.orderId,
      "metadata[userId]": params.userId,
      "metadata[courseId]": params.courseId,
    });

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`STRIPE_SESSION_FAILED: ${errTxt}`);
    }

    const session = (await res.json()) as { id: string; url: string };
    return {
      provider: "stripe",
      externalOrderId: session.id,
      checkoutUrl: session.url,
    };
  }

  return { provider: "reserved" };
}

/**
 * Verify a returning Stripe Checkout Session directly with Stripe API and unlock enrollment atomically.
 * Eliminates race conditions between browser return redirect and asynchronous webhook delivery.
 */
export async function verifyAndFulfillStripeSession(
  sessionId: string,
  userId: string,
  courseId: string
): Promise<boolean> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey || !sessionId || !sessionId.startsWith("cs_")) {
    return false;
  }

  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${stripeKey}` },
      cache: "no-store",
    }
  );
  if (!res.ok) return false;

  const session = (await res.json()) as {
    id: string;
    payment_status?: string;
    metadata?: { orderId?: string; userId?: string; courseId?: string };
  };

  if (
    session.payment_status !== "paid" ||
    session.metadata?.courseId !== courseId ||
    session.metadata?.userId !== userId ||
    !session.metadata?.orderId
  ) {
    return false;
  }

  const orderId = session.metadata.orderId;
  const eventKey = `stripe_session_${session.id}`;
  const payloadHash = crypto.createHash("sha256").update(session.id, "utf8").digest("hex");

  await prisma.$transaction(async (tx) => {
    const existingEvt = await tx.paymentWebhookEvent.findUnique({ where: { eventId: eventKey } });
    if (!existingEvt) {
      await tx.paymentWebhookEvent.create({
        data: {
          eventId: eventKey,
          provider: "stripe",
          eventType: "checkout.session.verified",
          payloadHash,
        },
      });
    }

    const order = await tx.paymentOrder.findUnique({
      where: { id: orderId },
      include: { course: { select: { title: true } } },
    });
    if (!order || order.userId !== userId || order.courseId !== courseId) {
      return;
    }

    if (order.status !== "PAID") {
      if (order.couponId) {
        await claimCouponRedemptionInTx(tx, order.couponId);
      }

      await tx.paymentOrder.update({
        where: { id: order.id },
        data: { status: "PAID", paidAt: new Date() },
      });

      await tx.notification.create({
        data: {
          userId,
          title: `Payment Verified & Cohort Unlocked: ${order.course.title}`,
          message: "Your payment was verified by Stripe. Welcome to your SikshaLive cohort!",
          type: "enrollment",
          linkUrl: `/learn/${courseId}`,
        },
      });
    }

    await tx.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId, progressPct: 0 },
    });
  });

  await recordAuditLog({
    actorId: userId,
    actorEmail: "stripe",
    action: "PAYMENT_SESSION_VERIFIED",
    targetType: "ORDER",
    targetId: orderId,
    metadata: { sessionId: session.id, courseId },
  });

  try {
    await dispatchPaymentReceiptEmail(orderId);
  } catch (emailErr) {
    logStructuredEvent("warn", "STRIPE_RECEIPT_EMAIL_FAILED", {
      orderId,
      error: emailErr instanceof Error ? emailErr.message : String(emailErr),
    });
  }

  return true;
}

/**
 * Verify synchronous Razorpay checkout handler HMAC signature (`order_id|payment_id`)
 * and unlock enrollment atomically without waiting for async webhook delivery.
 */
export async function verifyAndFulfillRazorpayPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  userId: string;
  courseId: string;
}): Promise<boolean> {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`, "utf8")
    .digest("hex");

  const sigBuf = Buffer.from(params.razorpaySignature.trim(), "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  const order = await prisma.paymentOrder.findFirst({
    where: {
      externalRef: params.razorpayOrderId,
      userId: params.userId,
      courseId: params.courseId,
    },
    include: { course: { select: { title: true } } },
  });

  if (!order) return false;

  const eventKey = `rzp_handler_${params.razorpayPaymentId}`;
  const payloadHash = crypto
    .createHash("sha256")
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`, "utf8")
    .digest("hex");

  await prisma.$transaction(async (tx) => {
    const existingEvt = await tx.paymentWebhookEvent.findUnique({ where: { eventId: eventKey } });
    if (!existingEvt) {
      await tx.paymentWebhookEvent.create({
        data: {
          eventId: eventKey,
          provider: "razorpay",
          eventType: "checkout.handler.verified",
          payloadHash,
        },
      });
    }

    if (order.status !== "PAID") {
      if (order.couponId) {
        await claimCouponRedemptionInTx(tx, order.couponId);
      }

      await tx.paymentOrder.update({
        where: { id: order.id },
        data: { status: "PAID", paidAt: new Date() },
      });

      await tx.notification.create({
        data: {
          userId: params.userId,
          title: `Payment Verified & Cohort Unlocked: ${order.course.title}`,
          message: "Your Razorpay payment is confirmed and cohort access is now active.",
          type: "enrollment",
          linkUrl: `/learn/${params.courseId}`,
        },
      });
    }

    await tx.enrollment.upsert({
      where: { userId_courseId: { userId: params.userId, courseId: params.courseId } },
      update: {},
      create: { userId: params.userId, courseId: params.courseId, progressPct: 0 },
    });
  });

  await recordAuditLog({
    actorId: params.userId,
    actorEmail: "razorpay",
    action: "RAZORPAY_PAYMENT_VERIFIED",
    targetType: "ORDER",
    targetId: order.id,
    metadata: {
      razorpayOrderId: params.razorpayOrderId,
      razorpayPaymentId: params.razorpayPaymentId,
      courseId: params.courseId,
    },
  });

  try {
    await dispatchPaymentReceiptEmail(order.id);
  } catch (emailErr) {
    logStructuredEvent("warn", "RAZORPAY_RECEIPT_EMAIL_FAILED", {
      orderId: order.id,
      error: emailErr instanceof Error ? emailErr.message : String(emailErr),
    });
  }

  return true;
}
