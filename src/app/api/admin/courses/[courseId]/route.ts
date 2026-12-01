/**
 * @module src/app/api/admin/courses/[courseId]/route.ts
 * @description Admin course fetch, update, and cascade delete operations.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminCourseDetails, updateCourse, deleteCourse } from "@/services/admin.service";
import { updateCourseSchema } from "@/validations/course.schema";
import { recordAuditLog } from "@/lib/audit";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const course = await getAdminCourseDetails(params.courseId);

    if (!course) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Course not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { course } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { success: false, error: { code: "ADMIN_ERROR", message: error.message } },
      { status }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = updateCourseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const course = await updateCourse(params.courseId, parsed.data);

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "COURSE_UPDATE",
      targetType: "COURSE",
      targetId: params.courseId,
      metadata: { isPublished: course.isPublished },
      req,
    });

    return NextResponse.json({ success: true, data: { course } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "ADMIN_ERROR", message: error.message } },
      { status }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireAdmin();
    await deleteCourse(params.courseId);

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "COURSE_DELETE",
      targetType: "COURSE",
      targetId: params.courseId,
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { success: false, error: { code: "ADMIN_ERROR", message: error.message } },
      { status }
    );
  }
}
