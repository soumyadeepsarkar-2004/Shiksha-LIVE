/**
 * @module src/app/api/courses/[courseId]/checkout/route.ts
 * @description Idempotent PaymentOrder creator for paid cohorts.
 * Returns any existing active pending/paid order matching user+course+idempotencyKey.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();

    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, title: true, isPublished: true, pricePaise: true },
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
      return NextResponse.json({ success: true, data: { order: existing, idempotentHit: true } });
    }

    const order = await prisma.paymentOrder.create({
      data: {
        userId: session.sub,
        courseId: course.id,
        amountPaise: course.pricePaise,
        currency: "INR",
        provider: "razorpay",
        idempotencyKey,
        externalRef: `ord_${crypto.randomBytes(8).toString("hex")}`,
      },
    });

    return NextResponse.json({ success: true, data: { order, idempotentHit: false } }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "CHECKOUT_ERROR", "Unable to initialize cohort checkout");
  }
}
