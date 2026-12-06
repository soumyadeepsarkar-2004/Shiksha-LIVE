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

export interface PlatformShowcaseReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: string;
  authorName: string;
  authorHeadline: string | null;
  courseTitle: string;
  courseBatchTag: string;
  courseSlug: string;
}

export interface PlatformReviewSummary {
  averageRating: number | null;
  totalReviews: number;
  reviews: PlatformShowcaseReview[];
}

export async function getPlatformShowcaseReviews(
  limit: number = 2
): Promise<PlatformReviewSummary> {
  const allRatings = await prisma.courseReview.findMany({
    where: { course: { isPublished: true } },
    orderBy: [{ rating: "desc" }, { updatedAt: "desc" }],
    include: {
      user: {
        select: { fullName: true, headline: true },
      },
      course: {
        select: { title: true, batchTag: true, slug: true },
      },
    },
  });

  const totalReviews = allRatings.length;
  const averageRating =
    totalReviews > 0
      ? Number((allRatings.reduce((s, r) => s + r.rating, 0) / totalReviews).toFixed(1))
      : null;

  return {
    averageRating,
    totalReviews,
    reviews: allRatings.slice(0, limit).map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      createdAt: r.updatedAt.toISOString(),
      authorName: r.user.fullName,
      authorHeadline: r.user.headline,
      courseTitle: r.course.title,
      courseBatchTag: r.course.batchTag,
      courseSlug: r.course.slug,
    })),
  };
}

export async function getAdminAllReviews() {
  const rows = await prisma.courseReview.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      course: { select: { id: true, title: true, batchTag: true, slug: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    courseId: r.course.id,
    courseTitle: r.course.title,
    courseBatchTag: r.course.batchTag,
    courseSlug: r.course.slug,
    authorName: r.user.fullName,
    authorEmail: r.user.email,
  }));
}
