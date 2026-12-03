/**
 * @module src/app/api/admin/courses/[courseId]/quiz/route.ts
 * @description Updates quiz settings (title, time limit, enabled state).
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { upsertQuizSettingsSchema } from "@/validations/quiz.schema";
import { upsertQuizSettings } from "@/services/admin.service";
import { handleApiError } from "@/lib/api-error";

export async function PUT(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = upsertQuizSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const quiz = await upsertQuizSettings(params.courseId, parsed.data);

    return NextResponse.json({ success: true, data: { quiz } });
  } catch (error) {
    return handleApiError(error, "QUIZ_SETTINGS_ERROR", "Unable to update assessment settings");
  }
}
