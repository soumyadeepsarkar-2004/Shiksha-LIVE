/**
 * @module src/app/api/courses/[courseId]/quiz/start/route.ts
 * @description Starts a timed Final Assessment attempt.
 * Sanitizes questions to remove answer keys before sending to the client.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { startQuizAttempt } from "@/services/quiz.service";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";

export async function POST(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`quiz:start:${session.sub}`, 15, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many assessment start attempts. Please wait a minute." } },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }
    const quizData = await startQuizAttempt(params.courseId, session.sub);

    return NextResponse.json({ success: true, data: quizData });
  } catch (error) {
    return handleApiError(error, "QUIZ_START_ERROR", "Unable to start examination");
  }
}
