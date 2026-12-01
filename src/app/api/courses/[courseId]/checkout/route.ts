/**
 * @module src/app/api/courses/[courseId]/checkout/route.ts
 * @description Idempotent PaymentOrder creator wired to Razorpay / Stripe gateway adapters.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { initializeGatewayCheckout, getPaymentGatewayMode } from "@/lib/payments";
import { handleApiError } from "@/lib/api-error";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();

    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, slug: true, title: true, isPublished: true, pricePaise: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json(
        { success: false, error: { code: "COURSE_UNAVAILABLE", message: "Course not found or not published" } },
        { status: 404 }
      );
    }

    if (course.pricePaise <= 0) {
      return NextResponse.json(
        { success: false, error: { code: "FREE_COURSE", message: "This cohort is free; call /enroll directly" } },
        { status: 400 }
      );
    }

    const headerKey = req.headers.get("idempotency-key")?.trim();
    const idempotencyKey =
      headerKey && headerKey.length >= 8
        ? `${session.sub}:${headerKey}`
        : `order:${session.sub}:${course.id}`;

    const existing = await prisma.paymentOrder.findUnique({
      where: { idempotencyKey },
    });

    if (existing) {
      const gateway =
        existing.status === "PAID"
          ? { provider: existing.provider, externalOrderId: existing.externalRef || undefined }
          : await initializeGatewayCheckout({
              orderId: existing.id,
              userId: session.sub,
              courseId: course.id,
              courseSlug: course.slug,
              courseTitle: course.title,
              amountPaise: existing.amountPaise,
              customerEmail: session.email,
            });

      return NextResponse.json({
        success: true,
        data: { order: existing, gateway, idempotentHit: true },
      });
    }

    const gatewayMode = getPaymentGatewayMode();
    const order = await prisma.paymentOrder.create({
      data: {
        userId: session.sub,
        courseId: course.id,
        amountPaise: course.pricePaise,
        currency: "INR",
        provider: gatewayMode === "reserved-only" ? "razorpay" : gatewayMode,
        idempotencyKey,
        externalRef: `ord_${crypto.randomBytes(8).toString("hex")}`,
      },
    });

    const gateway = await initializeGatewayCheckout({
      orderId: order.id,
      userId: session.sub,
      courseId: course.id,
      courseSlug: course.slug,
      courseTitle: course.title,
      amountPaise: order.amountPaise,
      customerEmail: session.email,
    });

    const updatedOrder = gateway.externalOrderId
      ? await prisma.paymentOrder.update({
          where: { id: order.id },
          data: { externalRef: gateway.externalOrderId, provider: gateway.provider },
        })
      : order;

    return NextResponse.json(
      { success: true, data: { order: updatedOrder, gateway, idempotentHit: false } },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "CHECKOUT_ERROR", "Unable to initialize cohort checkout");
  }
}
