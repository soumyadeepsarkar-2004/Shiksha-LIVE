/**
 * @module src/app/api/admin/lessons/[lessonId]/route.ts
 * @description Updates or deletes a lesson item.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateLessonSchema } from "@/validations/lesson.schema";
import { updateLesson, deleteLesson } from "@/services/admin.service";

export async function PATCH(
  req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = updateLessonSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const updated = await updateLesson(params.lessonId, parsed.data);

    return NextResponse.json({ success: true, data: { lesson: updated } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "LESSON_ERROR", message: error.message } },
      { status }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    await requireAdmin();
    await deleteLesson(params.lessonId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "LESSON_ERROR", message: error.message } },
      { status }
    );
  }
}
