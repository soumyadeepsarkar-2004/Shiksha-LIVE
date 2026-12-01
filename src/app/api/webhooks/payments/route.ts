/**
 * @module src/app/api/webhooks/payments/route.ts
 * @description Signature-verified, idempotent payment webhook handler unlocking cohort enrollments.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";

const webhookPayloadSchema = z.object({
  eventId: z.string().min(4).max(120),
  provider: z.string().min(2).max(40).default("razorpay"),
  eventType: z.string().min(2).max(80),
  orderId: z.string().min(1),
});

function verifyHmacSignature(rawBody: string, signatureHex: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const sigBuf = Buffer.from(signatureHex.trim(), "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function POST(req: Request) {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!secret || secret.trim().length < 16) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "WEBHOOK_SECRET_NOT_CONFIGURED",
            message: "Payment webhook verification secret is not configured.",
          },
        },
        { status: 503 }
      );
    }

    const rawBody = await req.text();
    const sig = req.headers.get("x-payment-signature") || "";
    if (!sig || !verifyHmacSignature(rawBody, sig, secret)) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_SIGNATURE", message: "Webhook signature mismatch" } },
        { status: 401 }
      );
    }

    const parsed = webhookPayloadSchema.safeParse(JSON.parse(rawBody));
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const { eventId, provider, eventType, orderId } = parsed.data;
    const payloadHash = crypto.createHash("sha256").update(rawBody, "utf8").digest("hex");

    // Check deduplicated webhook table first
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
            title: `Cohort Unlocked: ${order.course.title}`,
            message: "Payment confirmed. Welcome to your live SikshaLive cohort!",
            type: "enrollment",
            linkUrl: `/learn/${order.courseId}`,
          },
        });
      }

      return order;
    });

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
    return handleApiError(error, "WEBHOOK_ERROR", "Unable to process payment webhook");
  }
}
