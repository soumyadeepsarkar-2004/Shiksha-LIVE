/**
 * @module src/app/api/admin/courses/[courseId]/modules/[moduleId]/route.ts
 * @description Updates or deletes a module and cascades lesson items.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateModuleSchema } from "@/validations/lesson.schema";
import { updateModule, deleteModule } from "@/services/admin.service";

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string; moduleId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = updateModuleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const updated = await updateModule(params.moduleId, parsed.data.title, parsed.data.description);

    return NextResponse.json({ success: true, data: { module: updated } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "MODULE_ERROR", message: error.message } },
      { status }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { courseId: string; moduleId: string } }
) {
  try {
    await requireAdmin();
    await deleteModule(params.moduleId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "MODULE_ERROR", message: error.message } },
      { status }
    );
  }
}
