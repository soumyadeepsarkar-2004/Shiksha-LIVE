/**
 * @module src/services/review.service.ts
 * @description Verified student course reviews and aggregated rating queries (omits user email PII).
 */
import prisma from "@/lib/prisma";

export interface PublicCourseReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  authorName: string;
  authorHeadline: string | null;
  isCertified: boolean;
  isOwnReview: boolean;
}

export interface CourseReviewSummary {
  averageRating: number | null;
  reviewCount: number;
  reviews: PublicCourseReview[];
}

export async function getCourseReviewsBundle(
  courseId: string,
  viewerUserId?: string
): Promise<CourseReviewSummary> {
  const [rows, certifiedUsers] = await Promise.all([
    prisma.courseReview.findMany({
      where: { courseId },
      orderBy: { updatedAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            headline: true,
          },
        },
      },
    }),
    prisma.certificate.findMany({
      where: { courseId },
      select: { userId: true },
    }),
  ]);

  const certifiedSet = new Set(certifiedUsers.map((c) => c.userId));
  const reviewCount = rows.length;
  const averageRating =
    reviewCount > 0
      ? Number((rows.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
      : null;

  return {
    averageRating,
    reviewCount,
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      authorId: r.user.id,
      authorName: r.user.fullName,
      authorHeadline: r.user.headline,
      isCertified: certifiedSet.has(r.userId),
      isOwnReview: viewerUserId ? r.userId === viewerUserId : false,
    })),
  };
}
