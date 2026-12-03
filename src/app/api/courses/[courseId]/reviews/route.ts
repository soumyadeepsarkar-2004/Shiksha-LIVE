/**
 * @module src/app/api/courses/[courseId]/reviews/route.ts
 * @description Verified student course reviews API (enforces cohort enrollment before rating).
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentSession, requireUser } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { getCourseReviewsBundle } from "@/services/review.service";

const reviewSchema = z.object({
  rating: z.number().int().min(1, "Rating must be 1–5 stars").max(5, "Rating must be 1–5 stars"),
  title: z.string().trim().max(80, "Title cannot exceed 80 characters").optional().nullable(),
  comment: z
    .string()
    .trim()
    .min(8, "Review comment must be at least 8 characters")
    .max(1000, "Review comment cannot exceed 1000 characters"),
});

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: params.courseId },
      select: { id: true, isPublished: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Course not found" } },
        { status: 404 }
      );
    }

    const session = await getCurrentSession();
    const bundle = await getCourseReviewsBundle(course.id, session?.sub);

    return NextResponse.json({ success: true, data: bundle });
  } catch (error) {
    return handleApiError(error, "REVIEW_FETCH_ERROR", "Unable to load course reviews");
  }
}

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`review:${session.sub}`, 10, 900_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many review submissions. Please try again in ${rl.retryAfterSeconds} seconds.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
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
      select: { id: true, isPublished: true },
    });
    if (!course || !course.isPublished) {
      return NextResponse.json(
        { success: false, error: { code: "COURSE_UNAVAILABLE", message: "Course not found" } },
        { status: 404 }
      );
    }

    // Verified Reviewer Gate: must hold active cohort enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.sub, courseId: params.courseId },
      },
      select: { id: true },
    });

    if (!enrollment) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_ENROLLED",
            message: "Only enrolled scholars of this cohort can post a verified review.",
          },
        },
        { status: 403 }
      );
    }

    const saved = await prisma.courseReview.upsert({
      where: {
        userId_courseId: { userId: session.sub, courseId: params.courseId },
      },
      update: {
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
      },
      create: {
        courseId: params.courseId,
        userId: session.sub,
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "COURSE_REVIEW_SAVED",
      targetType: "CourseReview",
      targetId: saved.id,
      metadata: { courseId: params.courseId, rating: saved.rating },
      req,
    });

    const bundle = await getCourseReviewsBundle(params.courseId, session.sub);
    return NextResponse.json({ success: true, data: { saved, ...bundle } }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "REVIEW_SAVE_ERROR", "Unable to save course review");
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(req.url);
    const reviewId = searchParams.get("reviewId")?.trim();

    if (session.role === "ADMIN" && reviewId) {
      const existing = await prisma.courseReview.findUnique({
        where: { id: reviewId },
        select: { id: true, courseId: true },
      });
      if (!existing || existing.courseId !== params.courseId) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Review not found" } },
          { status: 404 }
        );
      }
      await prisma.courseReview.delete({ where: { id: reviewId } });
    } else {
      await prisma.courseReview.deleteMany({
        where: { userId: session.sub, courseId: params.courseId },
      });
    }

    const bundle = await getCourseReviewsBundle(params.courseId, session.sub);
    return NextResponse.json({ success: true, data: bundle });
  } catch (error) {
    return handleApiError(error, "REVIEW_DELETE_ERROR", "Unable to remove course review");
  }
}
