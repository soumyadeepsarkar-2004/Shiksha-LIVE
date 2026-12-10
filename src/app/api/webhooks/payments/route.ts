/**
 * @module src/app/api/webhooks/payments/route.ts
 * @description Signature-verified, idempotent payment webhook handler supporting Razorpay,
 * Stripe, and direct HMAC-signed webhooks to unlock cohort enrollments automatically.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";
import { claimCouponRedemptionInTx } from "@/lib/coupons";
import { dispatchPaymentReceiptEmail } from "@/lib/payment-receipts";
import { logStructuredEvent } from "@/lib/logger";

function safeCompareHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a.trim(), "utf8");
  const bufB = Buffer.from(b.trim(), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyHmacHex(rawBody: string, signatureHex: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  return safeCompareHex(signatureHex, expected);
}

function verifyStripeSignature(rawBody: string, header: string, secret: string): boolean {
  const parts = Object.fromEntries(
    header.split(",").map((kv) => {
      const [k, v] = kv.split("=");
      return [k?.trim(), v?.trim()];
    })
  );
  if (!parts.t || !parts.v1) return false;
  const tsSec = Number.parseInt(parts.t, 10);
  if (!Number.isFinite(tsSec)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsSec) > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${parts.t}.${rawBody}`, "utf8")
    .digest("hex");
  return safeCompareHex(parts.v1, expected);
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const stripeSig = req.headers.get("stripe-signature");
    const razorpaySig = req.headers.get("x-razorpay-signature");
    const genericSig = req.headers.get("x-payment-signature");

    let provider = "razorpay";
    let eventId = "";
    let eventType = "";
    let orderId = "";

    let bodyJson: any;
    try {
      bodyJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_JSON", message: "Invalid webhook JSON payload" } },
        { status: 400 }
      );
    }

    if (stripeSig) {
      const secret = process.env.STRIPE_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET;
      if (!secret || secret.trim().length < 16) {
        return NextResponse.json(
          { success: false, error: { code: "WEBHOOK_SECRET_NOT_CONFIGURED", message: "Stripe webhook secret not configured" } },
          { status: 503 }
        );
      }
      if (!verifyStripeSignature(rawBody, stripeSig, secret)) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_SIGNATURE", message: "Stripe signature mismatch" } },
          { status: 401 }
        );
      }
      provider = "stripe";
      eventId = String(bodyJson.id || "");
      eventType = bodyJson.type === "checkout.session.completed" ? "payment.captured" : String(bodyJson.type || "");
      orderId = String(bodyJson.data?.object?.metadata?.orderId || "");
    } else if (razorpaySig) {
      const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET;
      if (!secret || secret.trim().length < 16) {
        return NextResponse.json(
          { success: false, error: { code: "WEBHOOK_SECRET_NOT_CONFIGURED", message: "Razorpay webhook secret not configured" } },
          { status: 503 }
        );
      }
      if (!verifyHmacHex(rawBody, razorpaySig, secret)) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_SIGNATURE", message: "Razorpay signature mismatch" } },
          { status: 401 }
        );
      }
      provider = "razorpay";
      eventId = String(req.headers.get("x-razorpay-event-id") || bodyJson.payload?.payment?.entity?.id || "");
      eventType = String(bodyJson.event || "payment.captured");
      orderId = String(
        bodyJson.payload?.payment?.entity?.notes?.orderId ||
          bodyJson.payload?.order?.entity?.receipt ||
          ""
      );
    } else {
      const secret = process.env.PAYMENT_WEBHOOK_SECRET;
      if (!secret || secret.trim().length < 16) {
        return NextResponse.json(
          { success: false, error: { code: "WEBHOOK_SECRET_NOT_CONFIGURED", message: "Payment webhook secret not configured" } },
          { status: 503 }
        );
      }
      if (!genericSig || !verifyHmacHex(rawBody, genericSig, secret)) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_SIGNATURE", message: "Webhook signature mismatch" } },
          { status: 401 }
        );
      }
      provider = String(bodyJson.provider || "razorpay");
      eventId = String(bodyJson.eventId || "");
      eventType = String(bodyJson.eventType || "");
      orderId = String(bodyJson.orderId || "");
    }

    if (!eventId || !eventType || !orderId) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Missing required webhook event/order identifiers" } },
        { status: 400 }
      );
    }

    const payloadHash = crypto.createHash("sha256").update(rawBody, "utf8").digest("hex");

    const alreadyProcessed = await prisma.paymentWebhookEvent.findUnique({
      where: { eventId },
    });
    if (alreadyProcessed) {
      return NextResponse.json({ success: true, data: { deduplicated: true, eventId } });
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.paymentWebhookEvent.create({
        data: { eventId, provider, eventType, payloadHash },
      });

      const order = await tx.paymentOrder.findUnique({
        where: { id: orderId },
        include: { course: { select: { title: true } } },
      });
      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (eventType === "payment.captured") {
        const rawCapturedAmount =
          provider === "stripe"
            ? bodyJson.data?.object?.amount_total
            : (bodyJson.payload?.payment?.entity?.amount ?? bodyJson.amountPaise);
        const rawCapturedCurrency =
          provider === "stripe"
            ? bodyJson.data?.object?.currency
            : (bodyJson.payload?.payment?.entity?.currency ?? bodyJson.currency);

        if (typeof rawCapturedAmount !== "number" || !Number.isFinite(rawCapturedAmount)) {
          throw new Error("PAYMENT_AMOUNT_MISSING");
        }
        if (Math.round(rawCapturedAmount) < order.amountPaise) {
          throw new Error("PAYMENT_AMOUNT_MISMATCH");
        }
        if (typeof rawCapturedCurrency === "string" && rawCapturedCurrency.trim()) {
          if (rawCapturedCurrency.trim().toUpperCase() !== order.currency.toUpperCase()) {
            throw new Error("PAYMENT_CURRENCY_MISMATCH");
          }
        }

        if (order.status !== "PAID") {
          if (order.couponId) {
            await claimCouponRedemptionInTx(tx, order.couponId);
          }

          await tx.paymentOrder.update({
            where: { id: order.id },
            data: { status: "PAID", paidAt: new Date() },
          });

          await tx.enrollment.upsert({
            where: {
              userId_courseId: { userId: order.userId, courseId: order.courseId },
            },
            update: {},
            create: {
              userId: order.userId,
              courseId: order.courseId,
              progressPct: 0,
            },
          });

          await tx.notification.create({
            data: {
              userId: order.userId,
              title: `Payment Verified & Cohort Unlocked: ${order.course.title}`,
              message: "Your payment is confirmed and full cohort access is now active.",
              type: "enrollment",
              linkUrl: `/learn/${order.courseId}`,
            },
          });
        }
      }

      return order;
    });

    if (eventType === "payment.captured") {
      try {
        await dispatchPaymentReceiptEmail(result.id);
      } catch (emailErr) {
        logStructuredEvent("warn", "WEBHOOK_RECEIPT_EMAIL_FAILED", {
          orderId: result.id,
          error: emailErr instanceof Error ? emailErr.message : String(emailErr),
        });
      }
    }

    await recordAuditLog({
      actorId: result.userId,
      actorEmail: provider,
      action: "PAYMENT_WEBHOOK_PROCESSED",
      targetType: "ORDER",
      targetId: result.id,
      metadata: { eventId, eventType, courseId: result.courseId },
      req,
    });

    return NextResponse.json({ success: true, data: { deduplicated: false, orderId: result.id } });
  } catch (error: any) {
    if (error?.message === "ORDER_NOT_FOUND") {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Order not found" } },
        { status: 404 }
      );
    }
    if (error?.message === "PAYMENT_AMOUNT_MISMATCH" || error?.message === "PAYMENT_CURRENCY_MISMATCH") {
      return NextResponse.json(
        { success: false, error: { code: error.message, message: "Captured payment amount or currency does not match order" } },
        { status: 400 }
      );
    }
    return handleApiError(error, "WEBHOOK_ERROR", "Unable to process payment webhook");
  }
}
