/**
 * @module src/app/api/learn/[courseId]/workspace/route.ts
 * @description Enrollment-gated REST API for persisted student Notes, Faculty Doubts, and Peer Discussions.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";

const postWorkspaceSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("note"),
    lessonItemId: z.string().min(1),
    text: z.string().min(1).max(4000),
    timestampLabel: z.string().max(60).default("Lesson Note"),
  }),
  z.object({
    action: z.literal("doubt"),
    lessonItemId: z.string().min(1),
    category: z.string().min(1).max(60).default("Conceptual"),
    timestampLabel: z.string().max(60).default("@ 00:00"),
    question: z.string().min(3).max(4000),
  }),
  z.object({
    action: z.literal("upvote_doubt"),
    doubtId: z.string().min(1),
  }),
  z.object({
    action: z.literal("answer_doubt"),
    doubtId: z.string().min(1),
    facultyAnswer: z.string().min(2).max(5000),
  }),
  z.object({
    action: z.literal("comment"),
    lessonItemId: z.string().min(1),
    text: z.string().min(1).max(2000),
  }),
]);

async function assertCourseAccess(courseId: string, userId: string, role: string) {
  if (role === "ADMIN") return true;
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { id: true },
  });
  if (!enrollment) {
    throw new Error("NOT_ENROLLED");
  }
  return true;
}

async function assertLessonInCourse(lessonItemId: string, courseId: string) {
  const lesson = await prisma.lessonItem.findUnique({
    where: { id: lessonItemId },
    include: { module: { select: { courseId: true } } },
  });
  if (!lesson || lesson.module.courseId !== courseId) {
    throw new Error("INVALID_LESSON");
  }
}

export async function GET(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    await assertCourseAccess(params.courseId, session.sub, session.role);

    const { searchParams } = new URL(req.url);
    const lessonId = searchParams.get("lessonId") || undefined;

    const [notes, doubts, comments] = await Promise.all([
      prisma.lessonNote.findMany({
        where: {
          userId: session.sub,
          courseId: params.courseId,
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.courseDoubt.findMany({
        where: {
          courseId: params.courseId,
          ...(lessonId ? { lessonItemId: lessonId } : {}),
        },
        include: { user: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.lessonComment.findMany({
        where: {
          courseId: params.courseId,
          ...(lessonId ? { lessonItemId: lessonId } : {}),
        },
        include: { user: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        notes: notes.map((n) => ({
          id: n.id,
          lessonItemId: n.lessonItemId,
          text: n.text,
          timestamp: n.timestampLabel,
          createdAt: n.createdAt,
        })),
        doubts: doubts.map((d) => ({
          id: d.id,
          lessonItemId: d.lessonItemId,
          user: d.user.fullName,
          category: d.category,
          timestamp: d.timestampLabel,
          question: d.question,
          upvotes: d.upvotes,
          facultyAnswer: d.facultyAnswer
            ? {
                facultyName: d.facultyName || "SikshaLive Faculty",
                credentials: "Academic Faculty",
                answer: d.facultyAnswer,
                time: d.answeredAt
                  ? new Date(d.answeredAt).toLocaleDateString()
                  : "Verified",
              }
            : null,
        })),
        comments: comments.map((c) => ({
          id: c.id,
          lessonItemId: c.lessonItemId,
          user: c.user.fullName,
          text: c.text,
          upvotes: c.upvotes,
          time: new Date(c.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error, "WORKSPACE_FETCH_ERROR", "Unable to load workspace items");
  }
}

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`workspace:post:${session.sub}`, 20, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many workspace actions. Please slow down." } },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }
    await assertCourseAccess(params.courseId, session.sub, session.role);

    const body = await req.json();
    const parsed = postWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.action === "note") {
      await assertLessonInCourse(input.lessonItemId, params.courseId);
      const created = await prisma.lessonNote.create({
        data: {
          userId: session.sub,
          courseId: params.courseId,
          lessonItemId: input.lessonItemId,
          text: input.text.trim(),
          timestampLabel: input.timestampLabel,
        },
      });
      return NextResponse.json(
        {
          success: true,
          data: {
            id: created.id,
            lessonItemId: created.lessonItemId,
            text: created.text,
            timestamp: created.timestampLabel,
          },
        },
        { status: 201 }
      );
    }

    if (input.action === "doubt") {
      await assertLessonInCourse(input.lessonItemId, params.courseId);
      const created = await prisma.courseDoubt.create({
        data: {
          userId: session.sub,
          courseId: params.courseId,
          lessonItemId: input.lessonItemId,
          category: input.category,
          timestampLabel: input.timestampLabel,
          question: input.question.trim(),
          upvotes: 1,
        },
      });
      return NextResponse.json(
        {
          success: true,
          data: {
            id: created.id,
            lessonItemId: created.lessonItemId,
            user: session.fullName,
            category: created.category,
            timestamp: created.timestampLabel,
            question: created.question,
            upvotes: created.upvotes,
            facultyAnswer: null,
          },
        },
        { status: 201 }
      );
    }

    if (input.action === "upvote_doubt") {
      const voteLimit = await checkRateLimitAsync(`doubt:upvote:${session.sub}:${input.doubtId}`, 1, 86400000);
      if (!voteLimit.allowed) {
        return NextResponse.json(
          { success: false, error: { code: "ALREADY_UPVOTED", message: "You have already upvoted this doubt." } },
          { status: 409 }
        );
      }
      const updated = await prisma.courseDoubt.updateMany({
        where: { id: input.doubtId, courseId: params.courseId },
        data: { upvotes: { increment: 1 } },
      });
      if (updated.count === 0) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Doubt not found" } },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true });
    }

    if (input.action === "answer_doubt") {
      if (session.role !== "ADMIN") {
        throw new Error("FORBIDDEN");
      }
      const updated = await prisma.courseDoubt.updateMany({
        where: { id: input.doubtId, courseId: params.courseId },
        data: {
          facultyAnswer: input.facultyAnswer.trim(),
          facultyName: session.fullName,
          answeredAt: new Date(),
        },
      });
      if (updated.count === 0) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Doubt not found" } },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true });
    }

    // comment
    await assertLessonInCourse(input.lessonItemId, params.courseId);
    const created = await prisma.lessonComment.create({
      data: {
        userId: session.sub,
        courseId: params.courseId,
        lessonItemId: input.lessonItemId,
        text: input.text.trim(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: created.id,
          lessonItemId: created.lessonItemId,
          user: session.fullName,
          text: created.text,
          upvotes: created.upvotes,
          time: "Just now",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_LESSON") {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_LESSON", message: "Lesson does not belong to this course" } },
        { status: 404 }
      );
    }
    return handleApiError(error, "WORKSPACE_POST_ERROR", "Unable to save workspace item");
  }
}
