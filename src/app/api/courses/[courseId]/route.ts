/**
 * @module src/app/api/courses/[courseId]/route.ts
 * @description Retrieves syllabus and metadata for a specific course by slug or ID.
 * Strips private Teams meeting links unless caller is enrolled.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await getCurrentSession();
    const course = await getCourseBySlug(params.courseId, session?.sub);

    if (!course) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Course not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { course } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: "FETCH_ERROR", message: error.message } },
      { status: 500 }
    );
  }
}
