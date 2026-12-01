/**
 * @module src/app/api/learn/[courseId]/lessons/[lessonId]/route.ts
 * @description Loads lesson content, study materials, and sets last accessed lesson.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getStreamEmbedUrl } from "@/lib/stream";
import { toProtectedMaterialUrl } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string; lessonId: string } }
) {
  try {
    const session = await requireUser();

    // Verify student enrollment or admin
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.sub,
          courseId: params.courseId,
        },
      },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Enrollment required to access this lesson" } },
        { status: 403 }
      );
    }

    const lesson = await prisma.lessonItem.findUnique({
      where: { id: params.lessonId },
      include: {
        materials: true,
        module: { select: { courseId: true } },
      },
    });

    if (!lesson || lesson.module.courseId !== params.courseId) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Lesson not found in this course" } },
        { status: 404 }
      );
    }

    // Update last accessed lesson if student is enrolled
    if (enrollment) {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { lastLessonId: lesson.id },
      });
    }

    const embedUrl = lesson.streamVideoUid
      ? await getStreamEmbedUrl(lesson.streamVideoUid, {
          courseId: params.courseId,
          lessonId: lesson.id,
        })
      : null;

    return NextResponse.json({
      success: true,
      data: {
        lesson: {
          ...lesson,
          materials: lesson.materials.map((m) => ({
            ...m,
            fileUrl: toProtectedMaterialUrl(params.courseId, m.id, m.fileUrl),
          })),
          embedUrl,
        },
      },
    });
  } catch (error) {
    return handleApiError(error, "LESSON_FETCH_ERROR", "Unable to load lesson");
  }
}
