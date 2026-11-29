/**
 * @module src/app/api/admin/courses/[courseId]/quiz/questions/route.ts
 * @description Adds a multiple-choice question to a course quiz.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createQuestionSchema } from "@/validations/quiz.schema";
import { addQuestion } from "@/services/admin.service";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    // Find quiz for course
    let quiz = await prisma.quiz.findUnique({
      where: { courseId: params.courseId },
    });

    if (!quiz) {
      quiz = await prisma.quiz.create({
        data: {
          courseId: params.courseId,
          title: "Final Assessment",
          timeLimitMinutes: 20,
        },
      });
    }

    const question = await addQuestion(quiz.id, parsed.data);

    return NextResponse.json({ success: true, data: { question } }, { status: 201 });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "QUESTION_ERROR", message: error.message } },
      { status }
    );
  }
}
