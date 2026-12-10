/**
 * @module src/app/api/learn/[courseId]/route.ts
 * @description Retrieves syllabus tree, completed progress map, Teams live banner,
 * and exam unlock status for the Course Player workspace.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStudentCoursePlayer } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const playerData = await getStudentCoursePlayer(params.courseId, session.sub, {
      isAdmin: session.role === "ADMIN",
    });

    return NextResponse.json({ success: true, data: playerData });
  } catch (error) {
    return handleApiError(error, "PLAYER_ERROR", "Unable to load course classroom");
  }
}
