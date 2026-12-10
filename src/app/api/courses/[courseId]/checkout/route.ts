/**
 * @module src/app/api/courses/[courseId]/checkout/route.ts
 * @description Idempotent PaymentOrder creator with promo coupon validation, instant 100%
 * promo grant unlocks, and Razorpay / Stripe gateway initialization.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { initializeGatewayCheckout, getPaymentGatewayMode } from "@/lib/payments";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { recordAuditLog } from "@/lib/audit";
import { claimCouponRedemptionInTx, validateCouponForCourse } from "@/lib/coupons";
import { dispatchPaymentReceiptEmail } from "@/lib/payment-receipts";
import { logStructuredEvent } from "@/lib/logger";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`checkout:${session.sub}`, 10, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many checkout attempts. Please wait a minute.",
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    let requestedCouponCode = "";
    try {
      const rawText = await req.text();
      if (rawText.trim()) {
        const body = JSON.parse(rawText);
        if (typeof body?.couponCode === "string") {
          requestedCouponCode = body.couponCode.trim();
        }
      }
    } catch {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_JSON", message: "Invalid JSON payload" } },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, slug: true, title: true, isPublished: true, pricePaise: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "COURSE_UNAVAILABLE", message: "Course not found or not published" },
        },
        { status: 404 }
      );
    }

    if (course.pricePaise <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "FREE_COURSE", message: "This cohort is free; call /enroll directly" },
        },
        { status: 400 }
      );
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.sub, courseId: course.id } },
      select: { id: true },
    });
    if (existingEnrollment) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "ALREADY_ENROLLED", message: "You are already enrolled in this cohort" },
        },
        { status: 409 }
      );
    }

    let finalPaise = course.pricePaise;
    let discountPaise = 0;
    let appliedCouponId: string | null = null;
    let appliedCouponCode: string | null = null;

    if (requestedCouponCode) {
      const validation = await validateCouponForCourse({
        rawCode: requestedCouponCode,
        courseId: course.id,
        basePricePaise: course.pricePaise,
      });
      if (!validation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: { code: validation.errorCode, message: validation.message },
          },
          { status: 400 }
        );
      }
      finalPaise = validation.data.finalPaise;
      discountPaise = validation.data.discountPaise;
      appliedCouponId = validation.data.couponId;
      appliedCouponCode = validation.data.code;
    }

    const headerKey = req.headers.get("idempotency-key")?.trim();
    const idempotencyKey =
      headerKey && headerKey.length >= 8
        ? `${session.sub}:${headerKey}`
        : `order:${session.sub}:${course.id}`;

    const existing = await prisma.paymentOrder.findUnique({
      where: { idempotencyKey },
    });

    // If 100% discount coupon yields ₹0 payable, unlock enrollment atomically without gateway
    if (finalPaise === 0 && appliedCouponId && appliedCouponCode) {
      if (existing && existing.status === "PAID") {
        return NextResponse.json({
          success: true,
          data: {
            order: existing,
            gateway: { provider: existing.provider },
            unlockedByCoupon: true,
            idempotentHit: true,
          },
        });
      }

      const now = new Date();
      let unlockedOrder;
      try {
        unlockedOrder = await prisma.$transaction(async (tx) => {
          const claimed = await claimCouponRedemptionInTx(tx, appliedCouponId!);
          if (!claimed) {
            throw new Error("COUPON_EXHAUSTED");
          }

          const orderData = {
            amountPaise: 0,
            discountPaise,
            couponId: appliedCouponId,
            couponCode: appliedCouponCode,
            provider: "coupon",
            externalRef: `promo_${crypto.randomBytes(8).toString("hex")}`,
            status: "PAID",
            paidAt: now,
          };

          const savedOrder = existing
            ? await tx.paymentOrder.update({ where: { id: existing.id }, data: orderData })
            : await tx.paymentOrder.create({
                data: {
                  userId: session.sub,
                  courseId: course.id,
                  currency: "INR",
                  idempotencyKey,
                  ...orderData,
                },
              });

          await tx.enrollment.upsert({
            where: { userId_courseId: { userId: session.sub, courseId: course.id } },
            update: {},
            create: { userId: session.sub, courseId: course.id, progressPct: 0 },
          });

          await tx.notification.create({
            data: {
              userId: session.sub,
              title: `Cohort Unlocked (${appliedCouponCode}): ${course.title}`,
              message: "Your promo waiver was applied and full cohort access is now active.",
              type: "enrollment",
              linkUrl: `/learn/${course.id}`,
            },
          });

          return savedOrder;
        });
      } catch (txErr: any) {
        if (txErr?.message === "COUPON_EXHAUSTED") {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "COUPON_EXHAUSTED",
                message: "This promo code has reached its redemption limit",
              },
            },
            { status: 400 }
          );
        }
        throw txErr;
      }

      await recordAuditLog({
        actorId: session.sub,
        actorEmail: session.email,
        action: "COUPON_FULL_ENROLLMENT",
        targetType: "ORDER",
        targetId: unlockedOrder.id,
        metadata: { courseId: course.id, couponCode: appliedCouponCode, discountPaise },
        req,
      });

      try {
        await dispatchPaymentReceiptEmail(unlockedOrder.id);
      } catch (emailErr) {
        logStructuredEvent("warn", "PROMO_RECEIPT_EMAIL_FAILED", {
          orderId: unlockedOrder.id,
          error: emailErr instanceof Error ? emailErr.message : String(emailErr),
        });
      }

      return NextResponse.json(
        {
          success: true,
          data: {
            order: unlockedOrder,
            gateway: { provider: "coupon" },
            unlockedByCoupon: true,
            idempotentHit: Boolean(existing),
          },
        },
        { status: existing ? 200 : 201 }
      );
    }

    if (existing) {
      let targetOrder = existing;
      const pricingOrCouponChanged =
        existing.status !== "PAID" &&
        (existing.amountPaise !== finalPaise ||
          existing.couponId !== appliedCouponId ||
          existing.discountPaise !== discountPaise);

      if (pricingOrCouponChanged) {
        targetOrder = await prisma.paymentOrder.update({
          where: { id: existing.id },
          data: {
            amountPaise: finalPaise,
            discountPaise,
            couponId: appliedCouponId,
            couponCode: appliedCouponCode,
            externalRef: `ord_${crypto.randomBytes(8).toString("hex")}`,
          },
        });
      }

      const gateway =
        targetOrder.status === "PAID"
          ? { provider: targetOrder.provider, externalOrderId: targetOrder.externalRef || undefined }
          : await initializeGatewayCheckout({
              orderId: targetOrder.id,
              userId: session.sub,
              courseId: course.id,
              courseSlug: course.slug,
              courseTitle: course.title,
              amountPaise: targetOrder.amountPaise,
              customerEmail: session.email,
            });

      if (
        targetOrder.status !== "PAID" &&
        gateway.externalOrderId &&
        gateway.externalOrderId !== targetOrder.externalRef
      ) {
        targetOrder = await prisma.paymentOrder.update({
          where: { id: targetOrder.id },
          data: { externalRef: gateway.externalOrderId, provider: gateway.provider },
        });
      }

      return NextResponse.json({
        success: true,
        data: { order: targetOrder, gateway, idempotentHit: true },
      });
    }

    const gatewayMode = getPaymentGatewayMode();
    const order = await prisma.paymentOrder.create({
      data: {
        userId: session.sub,
        courseId: course.id,
        amountPaise: finalPaise,
        discountPaise,
        couponId: appliedCouponId,
        couponCode: appliedCouponCode,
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
