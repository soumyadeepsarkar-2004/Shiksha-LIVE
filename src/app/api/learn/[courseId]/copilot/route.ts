/**
 * @module src/app/api/learn/[courseId]/copilot/route.ts
 * @description Hardened enrollment-gated AI Study Copilot endpoint powered by Gemini Free Tier
 * with strict input validation, anti-injection filters, burst + daily quota caps, and caching.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import {
  COPILOT_MAX_QUESTION_CHARS,
  detectPromptAbuse,
  generateCopilotStudyReply,
  peekDailyQuotaUsage,
} from "@/lib/gemini-copilot";

const copilotSchema = z.object({
  lessonId: z.string().trim().min(1, "Lesson ID is required"),
  question: z
    .string()
    .trim()
    .min(3, "Question must be at least 3 characters")
    .max(
      COPILOT_MAX_QUESTION_CHARS,
      `Question must be ${COPILOT_MAX_QUESTION_CHARS} characters or fewer`
    ),
});

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.sub, courseId: params.courseId } },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "NOT_ENROLLED", message: "Enrollment required" } },
        { status: 403 }
      );
    }

    const usage = await peekDailyQuotaUsage(session.sub);
    return NextResponse.json({
      success: true,
      data: {
        configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        usedToday: usage.used,
        dailyLimit: usage.limit,
        remainingToday: Math.max(0, usage.limit - usage.used),
      },
    });
  } catch (error) {
    return handleApiError(error, "COPILOT_STATUS_ERROR", "Unable to check AI Copilot quota");
  }
}

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.sub, courseId: params.courseId } },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_ENROLLED",
            message: "Only enrolled scholars can query the cohort AI Study Copilot.",
          },
        },
        { status: 403 }
      );
    }

    // Burst rate limit: max 3 prompts per 60 seconds per user
    const burst = await checkRateLimitAsync(`copilot:burst:${session.sub}`, 3, 60_000);
    if (!burst.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Please wait ${burst.retryAfterSeconds} seconds before sending another AI Copilot question.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(burst.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = copilotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    if (detectPromptAbuse(parsed.data.question)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PROMPT_POLICY_REJECTED",
            message:
              "AI Study Copilot only answers curriculum and lesson questions for your enrolled cohort.",
          },
        },
        { status: 400 }
      );
    }

    const lesson = await prisma.lessonItem.findUnique({
      where: { id: parsed.data.lessonId },
      select: {
        id: true,
        title: true,
        contentMarkdown: true,
        module: {
          select: {
            course: { select: { id: true, title: true } },
          },
        },
      },
    });

    if (!lesson || lesson.module.course.id !== params.courseId) {
      return NextResponse.json(
        { success: false, error: { code: "LESSON_NOT_FOUND", message: "Lesson not found in cohort" } },
        { status: 404 }
      );
    }

    const result = await generateCopilotStudyReply({
      userId: session.sub,
      courseId: params.courseId,
      courseTitle: lesson.module.course.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      lessonSnippet: lesson.contentMarkdown || "",
      question: parsed.data.question,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    if (error?.message === "USER_DAILY_QUOTA_EXCEEDED") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DAILY_QUOTA_EXCEEDED",
            message:
              "You reached today's 10-question AI Copilot allowance. Ask unlimited questions in Instructor Query Chat!",
          },
        },
        { status: 429 }
      );
    }
    return handleApiError(error, "COPILOT_ERROR", "Unable to generate study reply right now");
  }
}
