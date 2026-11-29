/**
 * @module src/app/api/admin/courses/[courseId]/modules/route.ts
 * @description Appends a new module to a course syllabus.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createModuleSchema } from "@/validations/lesson.schema";
import { addModule } from "@/services/admin.service";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createModuleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const newModule = await addModule(params.courseId, parsed.data.title, parsed.data.description);

    return NextResponse.json({ success: true, data: { module: newModule } }, { status: 201 });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "MODULE_ERROR", message: error.message } },
      { status }
    );
  }
}
