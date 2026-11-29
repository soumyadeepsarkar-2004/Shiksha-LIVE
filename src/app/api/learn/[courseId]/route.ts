/**
 * @module src/app/api/learn/[courseId]/route.ts
 * @description Retrieves syllabus tree, completed progress map, Teams live banner,
 * and exam unlock status for the Course Player workspace.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStudentCoursePlayer } from "@/services/course.service";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const playerData = await getStudentCoursePlayer(params.courseId, session.sub);

    return NextResponse.json({ success: true, data: playerData });
  } catch (error: any) {
    const status = error.message === "UNAUTHORIZED" ? 401 : error.message === "NOT_ENROLLED" ? 403 : 400;
    return NextResponse.json(
      { success: false, error: { code: "PLAYER_ERROR", message: error.message } },
      { status }
    );
  }
}
