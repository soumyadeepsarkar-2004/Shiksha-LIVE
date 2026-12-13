/**
 * @module src/services/course.service.ts
 * @description Course catalog, enrollment, syllabus traversal, and student progress tracking.
 * Security invariant: Private Teams URLs and Cloudflare Stream UIDs are never exposed to unenrolled users.
 */
import prisma from "@/lib/prisma";
import { getStreamEmbedUrl } from "@/lib/stream";
import { extractS3ObjectKey } from "@/lib/s3";
import { createNotification, notifyAdmins } from "@/services/notification.service";
import { logStructuredEvent } from "@/lib/logger";
import { extractYouTubeThumbnailUrl, resolveCourseCoverUrl } from "@/lib/course-cover";

export function toProtectedMaterialUrl(courseId: string, materialId: string, rawUrl: string): string {
  if (
    rawUrl.startsWith("/api/media/blob?") ||
    rawUrl.startsWith("/uploads/") ||
    extractS3ObjectKey(rawUrl)
  ) {
    return `/api/learn/${courseId}/materials/${materialId}`;
  }
  return rawUrl;
}

export async function getCatalogCourses(
  userId?: string,
  mode?: string,
  batchTag?: string,
  searchQuery?: string,
  priceFilter?: string
) {
  const where: any = { isPublished: true };
  if (mode && (mode === "TEAMS_ONLY" || mode === "RECORDED_AND_LIVE")) {
    where.deliveryMode = mode;
  }
  if (priceFilter === "free") {
    where.pricePaise = 0;
  } else if (priceFilter === "paid") {
    where.pricePaise = { gt: 0 };
  }
  if (batchTag) {
    where.batchTag = { contains: batchTag };
  }
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim();
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { batchTag: { contains: q } },
    ];
  }

  const courses = await prisma.course.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            select: { id: true, type: true, streamVideoUid: true },
          },
        },
      },
      enrollments: userId
        ? {
            where: { userId },
            select: { progressPct: true, enrolledAt: true, completedAt: true },
          }
        : false,
      reviews: {
        select: { rating: true },
      },
    },
  });

  return courses.map((c) => {
    const totalLessons = c.modules.reduce((sum, m) => sum + m.lessons.length, 0);
    const enrollment = (c as any).enrollments?.[0] || null;
    const reviewCount = c.reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((c.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
        : null;
    const fallbackVideoUrl =
      c.modules
        .flatMap((m) => m.lessons)
        .map((l) => l.streamVideoUid)
        .find((uid) => Boolean(extractYouTubeThumbnailUrl(uid))) || null;

    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      batchTag: c.batchTag,
      durationLabel: c.durationLabel,
      description: c.description,
      thumbnailUrl: c.thumbnailUrl,
      fallbackVideoUrl,
      deliveryMode: c.deliveryMode,
      passingScorePct: c.passingScorePct,
      requiredCompletionPct: c.requiredCompletionPct,
      pricePaise: c.pricePaise,
      moduleCount: c.modules.length,
      lessonCount: totalLessons,
      averageRating,
      reviewCount,
      isEnrolled: !!enrollment,
      progressPct: enrollment ? enrollment.progressPct : 0,
    };
  });
}

export async function getCourseBySlug(
  slugOrId: string,
  userId?: string,
  options?: { includeUnpublished?: boolean }
) {
  const course = await prisma.course.findFirst({
    where: {
      AND: [
        { OR: [{ slug: slugOrId }, { id: slugOrId }] },
        ...(options?.includeUnpublished ? [] : [{ isPublished: true }]),
      ],
    },
    include: {
      teamsSchedule: true,
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            select: {
              id: true,
              title: true,
              type: true,
              orderIndex: true,
              videoDurationSec: true,
              streamVideoUid: true,
            },
          },
        },
      },
      quiz: {
        select: {
          id: true,
          title: true,
          timeLimitMinutes: true,
          isEnabled: true,
        },
      },
      enrollments: userId
        ? {
            where: { userId },
          }
        : false,
    },
  });

  if (!course) return null;

  const isEnrolled = !!(course as any).enrollments?.[0];
  const enrollment = (course as any).enrollments?.[0] || null;

  // Mask private Teams meeting URL if user is not enrolled
  const sanitizedTeamsSchedule = course.teamsSchedule
    ? {
        sessionTitle: course.teamsSchedule.sessionTitle,
        scheduledAt: course.teamsSchedule.scheduledAt,
        isActive: course.teamsSchedule.isActive,
        notes: course.teamsSchedule.notes,
        teamsMeetingUrl:
          isEnrolled || options?.includeUnpublished
            ? course.teamsSchedule.teamsMeetingUrl
            : null,
      }
    : null;

  // Compute safe public cover URL (explicit banner, YT thumbnail fallback, or branded OG graphic)
  // before stripping private streamVideoUid values from unauthenticated curriculum lessons.
  const coverUrl = resolveCourseCoverUrl(course);
  const sanitizedModules = course.modules.map((mod) => ({
    ...mod,
    lessons: mod.lessons.map(({ streamVideoUid: _omit, ...rest }) => rest),
  }));

  return {
    ...course,
    modules: sanitizedModules,
    coverUrl,
    teamsSchedule: sanitizedTeamsSchedule,
    isEnrolled,
    enrollment,
  };
}

export async function enrollStudent(courseId: string, userId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            take: 1,
          },
        },
        take: 1,
      },
    },
  });

  if (!course || !course.isPublished) {
    throw new Error("Course not found or not published");
  }

  if (course.pricePaise > 0) {
    const paidOrder = await prisma.paymentOrder.findFirst({
      where: {
        userId,
        courseId,
        status: "PAID",
      },
      select: { id: true },
    });
    if (!paidOrder) {
      throw new Error("PAYMENT_REQUIRED");
    }
  }

  const initialLessonId = course.modules[0]?.lessons[0]?.id || null;

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { id: true },
  });

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId, courseId },
    },
    update: {},
    create: {
      userId,
      courseId,
      progressPct: 0,
      lastLessonId: initialLessonId,
    },
  });

  if (!existing && course.pricePaise === 0) {
    try {
      await createNotification(userId, {
        title: `Enrolled: ${course.title}`,
        message: "You now have full access to all lectures, DPPs, and Instructor Query Chat.",
        type: "enrollment",
        linkUrl: `/learn/${course.id}`,
      });
      await notifyAdmins({
        title: `New Free Cohort Enrollment: ${course.title}`,
        message: `A student enrolled in [${course.batchTag}] ${course.title}.`,
        type: "enrollment",
        linkUrl: "/admin/students",
      });
    } catch (notifErr) {
      logStructuredEvent("warn", "FREE_ENROLLMENT_NOTIFICATION_FAILED", {
        courseId: course.id,
        error: notifErr instanceof Error ? notifErr.message : String(notifErr),
      });
    }
  }

  return enrollment;
}

export async function getStudentCoursePlayer(
  courseId: string,
  userId: string,
  options?: { isAdmin?: boolean }
) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (!enrollment && !options?.isAdmin) {
    throw new Error("NOT_ENROLLED");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      teamsSchedule: true,
      quiz: {
        select: {
          id: true,
          title: true,
          timeLimitMinutes: true,
          isEnabled: true,
          questions: { select: { id: true } },
        },
      },
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: {
              materials: true,
            },
          },
        },
      },
    },
  });

  if (!course) throw new Error("Course not found");

  // Get completed lessons & recorded watch-time progress for this user
  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const lessonProgressRows = await prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonItemId: { in: lessonIds },
    },
    select: { lessonItemId: true, isCompleted: true, watchedPct: true },
  });

  const completedSet = new Set(
    lessonProgressRows.filter((p) => p.isCompleted).map((p) => p.lessonItemId)
  );
  const watchedPctByLesson: Record<string, number> = {};
  for (const row of lessonProgressRows) {
    watchedPctByLesson[row.lessonItemId] = row.watchedPct;
  }

  // Check if student has already passed quiz & certificate
  const certificate = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  const isQuizUnlocked = enrollment
    ? enrollment.progressPct >= course.requiredCompletionPct
    : true;
  const effectiveEnrollment = enrollment || {
    id: `admin-preview-${course.id}`,
    userId,
    courseId: course.id,
    progressPct: 100,
    enrolledAt: new Date(),
    completedAt: null,
    lastLessonId: course.modules[0]?.lessons[0]?.id || null,
  };

  // Attach signed Cloudflare Stream embed URLs & enrollment-gated material URLs
  const modulesWithSignedStreams = await Promise.all(
    course.modules.map(async (mod) => ({
      ...mod,
      lessons: await Promise.all(
        mod.lessons.map(async (lesson) => ({
          ...lesson,
          materials: lesson.materials.map((m) => ({
            ...m,
            fileUrl: toProtectedMaterialUrl(courseId, m.id, m.fileUrl),
          })),
          embedUrl: lesson.streamVideoUid
            ? await getStreamEmbedUrl(lesson.streamVideoUid, { courseId, lessonId: lesson.id })
            : null,
        }))
      ),
    }))
  );

  return {
    course: {
      ...course,
      modules: modulesWithSignedStreams,
    },
    enrollment: effectiveEnrollment,
    completedLessonIds: Array.from(completedSet),
    watchedPctByLesson,
    isQuizUnlocked,
    certificate,
  };
}

export function resolveEffectiveWatchGatePct(
  lesson: { type: string; minVideoWatchPct?: number | null },
  course: { minVideoWatchPct?: number | null }
): number {
  if (lesson.type !== "VIDEO") return 0;
  if (lesson.minVideoWatchPct !== null && lesson.minVideoWatchPct !== undefined) {
    return Math.min(Math.max(lesson.minVideoWatchPct, 0), 100);
  }
  if (course.minVideoWatchPct !== null && course.minVideoWatchPct !== undefined) {
    return Math.min(Math.max(course.minVideoWatchPct, 0), 100);
  }
  return 0;
}

export async function recordLessonWatchProgress(
  lessonId: string,
  userId: string,
  reportedPct: number
) {
  const lesson = await prisma.lessonItem.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      type: true,
      minVideoWatchPct: true,
      module: {
        select: {
          courseId: true,
          course: {
            select: {
              minVideoWatchPct: true,
            },
          },
        },
      },
    },
  });

  if (!lesson) throw new Error("Lesson not found");

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.module.courseId } },
    select: { id: true },
  });
  if (!enrollment) {
    throw new Error("NOT_ENROLLED");
  }

  const clampedPct = Math.min(Math.max(Math.round(reportedPct), 0), 100);
  const existing = await prisma.lessonProgress.findUnique({
    where: { userId_lessonItemId: { userId, lessonItemId: lessonId } },
    select: { watchedPct: true },
  });
  const nextPct = Math.max(existing?.watchedPct ?? 0, clampedPct);

  await prisma.lessonProgress.upsert({
    where: { userId_lessonItemId: { userId, lessonItemId: lessonId } },
    update: { watchedPct: nextPct },
    create: {
      userId,
      lessonItemId: lessonId,
      isCompleted: false,
      watchedPct: nextPct,
    },
  });

  const requiredWatchPct = resolveEffectiveWatchGatePct(lesson, lesson.module.course);
  return {
    lessonId,
    watchedPct: nextPct,
    requiredWatchPct,
    eligibleForComplete: requiredWatchPct <= 0 || nextPct >= requiredWatchPct,
  };
}

export async function toggleLessonComplete(lessonId: string, userId: string, completed: boolean) {
  const lesson = await prisma.lessonItem.findUnique({
    where: { id: lessonId },
    include: {
      module: {
        include: {
          course: {
            include: {
              modules: {
                include: { lessons: { select: { id: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson) throw new Error("Lesson not found");

  const courseId = lesson.module.courseId;

  // Enforce active enrollment before writing progress rows
  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { id: true, progressPct: true },
  });
  if (!existingEnrollment) {
    throw new Error("NOT_ENROLLED");
  }

  const requiredWatchPct = resolveEffectiveWatchGatePct(lesson, lesson.module.course);
  if (completed && requiredWatchPct > 0) {
    const existingProgress = await prisma.lessonProgress.findUnique({
      where: { userId_lessonItemId: { userId, lessonItemId: lessonId } },
      select: { watchedPct: true },
    });
    const currentWatchedPct = existingProgress?.watchedPct ?? 0;
    if (currentWatchedPct < requiredWatchPct) {
      throw new Error(`WATCH_TIME_REQUIRED:${requiredWatchPct}:${currentWatchedPct}`);
    }
  }

  // 1. Upsert LessonProgress
  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonItemId: { userId, lessonItemId: lessonId },
    },
    update: {
      isCompleted: completed,
      completedAt: completed ? new Date() : null,
    },
    create: {
      userId,
      lessonItemId: lessonId,
      isCompleted: completed,
      completedAt: completed ? new Date() : null,
    },
  });

  // 2. Count total lessons in this course
  const allLessonIds = lesson.module.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const totalLessons = allLessonIds.length;

  const completedCount = await prisma.lessonProgress.count({
    where: {
      userId,
      lessonItemId: { in: allLessonIds },
      isCompleted: true,
    },
  });

  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 100;

  // 3. Update Enrollment
  const updatedEnrollment = await prisma.enrollment.update({
    where: { userId_courseId: { userId, courseId } },
    data: {
      progressPct,
      lastLessonId: lessonId,
      completedAt: progressPct >= 100 ? new Date() : null,
    },
  });

  if (existingEnrollment.progressPct < 100 && progressPct >= 100) {
    try {
      await createNotification(userId, {
        title: `Curriculum 100% Complete: ${lesson.module.course.title}`,
        message: "You finished every lesson! Attempt the Final Assessment to earn your verified certificate.",
        type: "achievement",
        linkUrl: `/learn/${courseId}/test`,
      });
    } catch (notifErr) {
      logStructuredEvent("warn", "COURSE_COMPLETION_NOTIFICATION_FAILED", {
        courseId,
        error: notifErr instanceof Error ? notifErr.message : String(notifErr),
      });
    }
  }

  return { progressPct, isCompleted: completed, enrollment: updatedEnrollment };
}
