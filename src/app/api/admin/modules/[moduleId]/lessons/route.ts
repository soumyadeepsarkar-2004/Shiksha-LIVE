/**
 * @module src/app/api/admin/modules/[moduleId]/lessons/route.ts
 * @description Creates a new lesson item of type VIDEO, TEAMS_SESSION, or STUDY_MATERIAL.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createLessonSchema } from "@/validations/lesson.schema";
import { addLesson } from "@/services/admin.service";

export async function POST(
  req: Request,
  { params }: { params: { moduleId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createLessonSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const lesson = await addLesson(params.moduleId, parsed.data);

    return NextResponse.json({ success: true, data: { lesson } }, { status: 201 });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "LESSON_CREATE_ERROR", message: error.message } },
      { status }
    );
  }
}
