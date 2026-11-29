/**
 * @module src/app/api/courses/[courseId]/quiz/start/route.ts
 * @description Starts a timed Final Assessment attempt.
 * Sanitizes questions to remove answer keys before sending to the client.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { startQuizAttempt } from "@/services/quiz.service";

export async function POST(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const quizData = await startQuizAttempt(params.courseId, session.sub);

    return NextResponse.json({ success: true, data: quizData });
  } catch (error: any) {
    const status = error.message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json(
      { success: false, error: { code: "QUIZ_START_ERROR", message: error.message } },
      { status }
    );
  }
}
