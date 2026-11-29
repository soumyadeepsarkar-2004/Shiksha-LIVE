/**
 * @module src/app/api/courses/[courseId]/enroll/route.ts
 * @description Enrolls an authenticated student in a published course.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { enrollStudent } from "@/services/course.service";

export async function POST(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const enrollment = await enrollStudent(params.courseId, session.sub);

    return NextResponse.json(
      { success: true, data: { enrollment } },
      { status: 201 }
    );
  } catch (error: any) {
    const status = error.message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json(
      { success: false, error: { code: "ENROLL_ERROR", message: error.message } },
      { status }
    );
  }
}
