/**
 * @module src/app/api/courses/[courseId]/coupon/route.ts
 * @description Authenticated, rate-limited promo code validator returning itemized INR discount math.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { validateCouponForCourse } from "@/lib/coupons";

const previewSchema = z.object({
  code: z.string().trim().min(1, "Enter a promo code").max(32),
});

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`coupon-check:${session.sub}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many promo code attempts. Wait ${rl.retryAfterSeconds} seconds.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, isPublished: true, pricePaise: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json(
        { success: false, error: { code: "COURSE_UNAVAILABLE", message: "Course not available" } },
        { status: 404 }
      );
    }

    if (course.pricePaise <= 0) {
      return NextResponse.json(
        { success: false, error: { code: "FREE_COURSE", message: "Free courses do not require a coupon" } },
        { status: 400 }
      );
    }

    const validation = await validateCouponForCourse({
      rawCode: parsed.data.code,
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

    return NextResponse.json({
      success: true,
      data: validation.data,
    });
  } catch (error) {
    return handleApiError(error, "COUPON_VALIDATE_ERROR", "Unable to validate promo code");
  }
}
