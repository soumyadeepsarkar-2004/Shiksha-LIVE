/**
 * @module src/app/api/courses/[courseId]/quiz/submit/route.ts
 * @description Grades submitted answers server-side atomically, validates timer limits,
 * and mints cryptographically unique Certificate upon passing.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { submitQuizAttempt } from "@/services/quiz.service";
import { submitQuizSchema } from "@/validations/quiz.schema";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`quiz:submit:${session.sub}`, 15, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many assessment submissions. Please wait a minute." } },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }
    const body = await req.json();
    const parsed = submitQuizSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const result = await submitQuizAttempt(
      params.courseId,
      session.sub,
      parsed.data.attemptId,
      parsed.data.answers
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error, "QUIZ_SUBMIT_ERROR", "Unable to submit assessment");
  }
}
