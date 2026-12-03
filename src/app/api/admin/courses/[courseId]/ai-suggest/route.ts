/**
 * @module src/app/api/admin/courses/[courseId]/ai-suggest/route.ts
 * @description Admin-only context-aware, purely suggestive Course Architect endpoint.
 * Reads the complete course blueprint (metadata, modules, lessons, quiz, schedule) and
 * generates reviewable ideas without modifying any saved database fields.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { getAdminCourseDetails } from "@/services/admin.service";
import { generateAdminCourseSuggestions } from "@/lib/gemini-copilot";
import { handleApiError } from "@/lib/api-error";

const SuggestSchema = z.object({
  focusArea: z.enum(["general", "curriculum", "quiz", "governance"]).default("general"),
  prompt: z.string().trim().min(3, "Ask a clear question or click a suggestion preset").max(400),
});

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireAdmin();

    const rate = await checkRateLimitAsync(`admin-ai-suggest:${session.sub}`, 12, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Wait ${rate.retryAfterSeconds}s before requesting another suggestion.`,
          },
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = SuggestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const course = await getAdminCourseDetails(params.courseId);
    if (!course) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Course not found" } },
        { status: 404 }
      );
    }

    const result = await generateAdminCourseSuggestions({
      course: {
        title: course.title,
        batchTag: course.batchTag,
        durationLabel: course.durationLabel,
        deliveryMode: course.deliveryMode,
        description: course.description,
        passingScorePct: course.passingScorePct,
        requiredCompletionPct: course.requiredCompletionPct,
        minVideoWatchPct: course.minVideoWatchPct,
        isPublished: course.isPublished,
        modules: course.modules.map((m) => ({
          title: m.title,
          lessons: m.lessons.map((l) => ({
            title: l.title,
            type: l.type,
            contentMarkdown: l.contentMarkdown,
          })),
        })),
        quizQuestions: course.quiz?.questions.map((q) => ({ prompt: q.prompt })) || [],
        teamsSessionTitle: course.teamsSchedule?.sessionTitle || null,
      },
      focusArea: parsed.data.focusArea,
      prompt: parsed.data.prompt,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error, "ADMIN_AI_SUGGEST_ERROR", "Unable to generate course suggestions");
  }
}
