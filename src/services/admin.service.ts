/**
 * @module src/services/admin.service.ts
 * @description Administration studio domain operations: telemetry KPIs, course wizard,
 * curriculum builder, teams scheduler, and enrollments ledger.
 */
import prisma from "@/lib/prisma";
import { CreateCourseInput, UpdateCourseInput, TeamsScheduleInput } from "@/validations/course.schema";

export async function getAdminStats() {
  const [
    allCourseFlags,
    totalStudents,
    totalEnrollments,
    totalCertificates,
    recentCourses,
  ] = await Promise.all([
    prisma.course.findMany({
      select: { isPublished: true, deliveryMode: true },
    }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.enrollment.count(),
    prisma.certificate.count(),
    prisma.course.findMany({
      take: 200,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { modules: true, enrollments: true, certificates: true },
        },
      },
    }),
  ]);

  const totalCourses = allCourseFlags.length;
  let publishedCourses = 0;
  let teamsOnlyCourses = 0;
  let hybridCourses = 0;

  for (const c of allCourseFlags) {
    if (c.isPublished) publishedCourses += 1;
    if (c.deliveryMode === "TEAMS_ONLY") teamsOnlyCourses += 1;
    else if (c.deliveryMode === "RECORDED_AND_LIVE") hybridCourses += 1;
  }
  const draftCourses = totalCourses - publishedCourses;

  return {
    totalCourses,
    publishedCourses,
    draftCourses,
    teamsOnlyCourses,
    hybridCourses,
    totalStudents,
    totalEnrollments,
    totalCertificates,
    recentCourses,
  };
}

export async function createCourseWithModules(data: CreateCourseInput) {
  // Generate clean URL slug
  const baseSlug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  const uniqueSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

  // Create course and N scaffolded modules atomically
  return await prisma.$transaction(async (tx) => {
    const course = await tx.course.create({
      data: {
        slug: uniqueSlug,
        title: data.title,
        batchTag: data.batchTag,
        durationLabel: data.durationLabel?.trim() || null,
        deliveryMode: data.deliveryMode,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl,
        passingScorePct: data.passingScorePct,
        requiredCompletionPct: data.requiredCompletionPct,
        minVideoWatchPct: data.minVideoWatchPct ?? null,
        pricePaise: data.pricePaise ?? 0,
        isPublished: false,
      },
    });

    // Auto-scaffold N modules
    const moduleCount = data.moduleCount || 3;
    for (let i = 0; i < moduleCount; i++) {
      await tx.module.create({
        data: {
          courseId: course.id,
          title: `Module ${i + 1}: Fundamentals & Practice`,
          description: `Key conceptual topics and guided sessions for Module ${i + 1}`,
          orderIndex: i,
        },
      });
    }

    // Initialize an empty quiz
    await tx.quiz.create({
      data: {
        courseId: course.id,
        title: `${course.title} — Final Certification Exam`,
        timeLimitMinutes: 20,
        isEnabled: true,
      },
    });

    return course;
  });
}

export async function getAdminCourseDetails(courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      teamsSchedule: true,
      quiz: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
          },
        },
      },
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: { materials: true },
          },
        },
      },
      _count: {
        select: { enrollments: true, certificates: true },
      },
    },
  });

  return course;
}

export async function updateCourse(courseId: string, data: UpdateCourseInput) {
  const normalizedData: UpdateCourseInput = {
    ...data,
    ...(data.durationLabel !== undefined
      ? { durationLabel: data.durationLabel?.trim() || null }
      : {}),
  };

  return await prisma.course.update({
    where: { id: courseId },
    data: normalizedData,
  });
}

export async function deleteCourse(courseId: string) {
  return await prisma.course.delete({
    where: { id: courseId },
  });
}

export async function upsertTeamsSchedule(courseId: string, data: TeamsScheduleInput) {
  return await prisma.teamsSchedule.upsert({
    where: { courseId },
    update: {
      sessionTitle: data.sessionTitle,
      teamsMeetingUrl: data.teamsMeetingUrl,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      isActive: data.isActive,
      notes: data.notes,
    },
    create: {
      courseId,
      sessionTitle: data.sessionTitle,
      teamsMeetingUrl: data.teamsMeetingUrl,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      isActive: data.isActive,
      notes: data.notes,
    },
  });
}

export async function addModule(courseId: string, title: string, description?: string | null) {
  const maxOrder = await prisma.module.aggregate({
    where: { courseId },
    _max: { orderIndex: true },
  });
  const nextOrder = (maxOrder._max.orderIndex ?? -1) + 1;

  return await prisma.module.create({
    data: {
      courseId,
      title,
      description,
      orderIndex: nextOrder,
    },
  });
}

export async function updateModule(moduleId: string, title?: string, description?: string | null) {
  return await prisma.module.update({
    where: { id: moduleId },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
    },
  });
}

export async function deleteModule(moduleId: string) {
  return await prisma.module.delete({
    where: { id: moduleId },
  });
}

export async function reorderModules(courseId: string, orderedModuleIds: string[]) {
  return await prisma.$transaction(
    orderedModuleIds.map((id, index) =>
      prisma.module.update({
        where: { id },
        data: { orderIndex: index },
      })
    )
  );
}

export async function addLesson(moduleId: string, data: any) {
  const maxOrder = await prisma.lessonItem.aggregate({
    where: { moduleId },
    _max: { orderIndex: true },
  });
  const nextOrder = (maxOrder._max.orderIndex ?? -1) + 1;

  return await prisma.lessonItem.create({
    data: {
      moduleId,
      title: data.title,
      type: data.type,
      orderIndex: nextOrder,
      contentMarkdown: data.contentMarkdown,
      streamVideoUid: data.streamVideoUid,
      videoDurationSec: data.videoDurationSec,
      minVideoWatchPct: data.minVideoWatchPct ?? null,
      teamsJoinUrl: data.teamsJoinUrl,
      teamsSessionAt: data.teamsSessionAt ? new Date(data.teamsSessionAt) : null,
      materials: data.materials
        ? {
            create: data.materials,
          }
        : undefined,
    },
    include: { materials: true },
  });
}

export async function updateLesson(lessonId: string, data: any) {
  return await prisma.$transaction(async (tx) => {
    if (Array.isArray(data.materials)) {
      await tx.lessonMaterial.deleteMany({
        where: { lessonItemId: lessonId },
      });
    }

    return await tx.lessonItem.update({
      where: { id: lessonId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.contentMarkdown !== undefined && { contentMarkdown: data.contentMarkdown }),
        ...(data.streamVideoUid !== undefined && { streamVideoUid: data.streamVideoUid }),
        ...(data.videoDurationSec !== undefined && { videoDurationSec: data.videoDurationSec }),
        ...(data.minVideoWatchPct !== undefined && { minVideoWatchPct: data.minVideoWatchPct }),
        ...(data.teamsJoinUrl !== undefined && { teamsJoinUrl: data.teamsJoinUrl }),
        ...(data.teamsSessionAt !== undefined && {
          teamsSessionAt: data.teamsSessionAt ? new Date(data.teamsSessionAt) : null,
        }),
        ...(Array.isArray(data.materials) && data.materials.length > 0
          ? {
              materials: {
                create: data.materials.map((m: any) => ({
                  fileName: m.fileName,
                  fileUrl: m.fileUrl,
                  fileSizeBytes: m.fileSizeBytes,
                  mimeType: m.mimeType,
                })),
              },
            }
          : {}),
      },
      include: { materials: true },
    });
  });
}

export async function deleteLesson(lessonId: string) {
  return await prisma.lessonItem.delete({
    where: { id: lessonId },
  });
}

export async function reorderLessons(targetModuleId: string, orderedLessonIds: string[]) {
  return await prisma.$transaction(
    orderedLessonIds.map((id, index) =>
      prisma.lessonItem.update({
        where: { id },
        data: {
          moduleId: targetModuleId,
          orderIndex: index,
        },
      })
    )
  );
}

export async function upsertQuizSettings(courseId: string, data: { title: string; timeLimitMinutes: number; isEnabled: boolean }) {
  return await prisma.quiz.upsert({
    where: { courseId },
    update: data,
    create: {
      courseId,
      ...data,
    },
  });
}

export async function addQuestion(quizId: string, data: { prompt: string; options: string[]; correctIndex: number; points: number }) {
  const maxOrder = await prisma.question.aggregate({
    where: { quizId },
    _max: { orderIndex: true },
  });
  const nextOrder = (maxOrder._max.orderIndex ?? -1) + 1;

  return await prisma.question.create({
    data: {
      quizId,
      prompt: data.prompt,
      options: JSON.stringify(data.options),
      correctIndex: data.correctIndex,
      points: data.points || 1,
      orderIndex: nextOrder,
    },
  });
}

export async function updateQuestion(questionId: string, data: any) {
  return await prisma.question.update({
    where: { id: questionId },
    data: {
      ...(data.prompt !== undefined && { prompt: data.prompt }),
      ...(data.options !== undefined && { options: JSON.stringify(data.options) }),
      ...(data.correctIndex !== undefined && { correctIndex: data.correctIndex }),
      ...(data.points !== undefined && { points: data.points }),
    },
  });
}

export async function deleteQuestion(questionId: string) {
  return await prisma.question.delete({
    where: { id: questionId },
  });
}

export async function getStudentsLedger() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { createdAt: "desc" },
    include: {
      enrollments: {
        include: {
          course: {
            select: { id: true, title: true, batchTag: true, deliveryMode: true },
          },
        },
      },
      quizAttempts: {
        orderBy: { startedAt: "desc" },
        include: {
          quiz: {
            include: { course: { select: { title: true } } },
          },
        },
      },
      certificates: {
        include: {
          course: { select: { title: true, batchTag: true } },
        },
      },
    },
  });

  return students;
}
