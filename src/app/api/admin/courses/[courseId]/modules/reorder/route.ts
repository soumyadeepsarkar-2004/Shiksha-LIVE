/**
 * @module src/app/api/admin/courses/[courseId]/modules/reorder/route.ts
 * @description Persists normalized 0-based module order array inside a single transaction.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { reorderModulesSchema } from "@/validations/lesson.schema";
import { reorderModules } from "@/services/admin.service";

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = reorderModulesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    await reorderModules(params.courseId, parsed.data.orderedModuleIds);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "REORDER_ERROR", message: error.message } },
      { status }
    );
  }
}
