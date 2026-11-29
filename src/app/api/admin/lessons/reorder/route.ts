/**
 * @module src/app/api/admin/lessons/reorder/route.ts
 * @description Supports moving lessons within or across modules and updates orderIndex.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { reorderLessonsSchema } from "@/validations/lesson.schema";
import { reorderLessons } from "@/services/admin.service";

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = reorderLessonsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    await reorderLessons(parsed.data.targetModuleId, parsed.data.orderedLessonIds);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "REORDER_ERROR", message: error.message } },
      { status }
    );
  }
}
