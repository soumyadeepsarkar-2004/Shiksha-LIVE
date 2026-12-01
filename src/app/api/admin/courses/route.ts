/**
 * @module src/app/api/admin/courses/route.ts
 * @description Creates a new course and scaffolds initial modules inside a transaction.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createCourseSchema } from "@/validations/course.schema";
import { createCourseWithModules } from "@/services/admin.service";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = createCourseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const course = await createCourseWithModules(parsed.data);

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "COURSE_CREATE",
      targetType: "COURSE",
      targetId: course.id,
      metadata: { title: course.title, slug: course.slug },
      req,
    });

    return NextResponse.json({ success: true, data: { course } }, { status: 201 });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      { success: false, error: { code: "COURSE_CREATE_ERROR", message: error.message } },
      { status }
    );
  }
}
