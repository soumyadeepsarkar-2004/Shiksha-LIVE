/**
 * @module src/app/api/admin/courses/[courseId]/quiz/questions/[questionId]/route.ts
 * @description Updates or deletes a multiple choice question.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateQuestionSchema } from "@/validations/quiz.schema";
import { updateQuestion, deleteQuestion } from "@/services/admin.service";

export async function PATCH(
  req: Request,
  { params }: { params: { questionId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = updateQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const updated = await updateQuestion(params.questionId, parsed.data);

    return NextResponse.json({ success: true, data: { question: updated } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "QUESTION_ERROR", message: error.message } },
      { status }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { questionId: string } }
) {
  try {
    await requireAdmin();
    await deleteQuestion(params.questionId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "QUESTION_ERROR", message: error.message } },
      { status }
    );
  }
}
