/**
 * @module src/app/api/courses/[courseId]/enroll/route.ts
 * @description Enrolls an authenticated student in a published course.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { enrollStudent } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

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
  } catch (error) {
    if (error instanceof Error && error.message === "Course not found or not published") {
      return NextResponse.json(
        { success: false, error: { code: "COURSE_UNAVAILABLE", message: error.message } },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message === "PAYMENT_REQUIRED") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PAYMENT_REQUIRED",
            message: "Paid cohort requires confirmed checkout before enrollment.",
          },
        },
        { status: 402 }
      );
    }
    return handleApiError(error, "ENROLL_ERROR", "Unable to complete enrollment");
  }
}
