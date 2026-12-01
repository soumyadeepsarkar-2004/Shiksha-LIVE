/**
 * @module src/lib/payments.ts
 * @description Live payment gateway adapters (Razorpay & Stripe) with native fetch and zero extra SDK lock-in.
 */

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
      success_url: `${appUrl}/learn/${params.courseId}?checkout=success`,
      cancel_url: `${appUrl}/courses/${params.courseSlug}?checkout=cancelled`,
      customer_email: params.customerEmail,
      "line_items[0][price_data][currency]": "inr",
      "line_items[0][price_data][unit_amount]": String(params.amountPaise),
      "line_items[0][price_data][product_data][name]": params.courseTitle,
      "line_items[0][quantity]": "1",
      "metadata[orderId]": params.orderId,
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
