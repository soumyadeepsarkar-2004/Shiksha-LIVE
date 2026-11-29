/**
 * @module src/app/api/lessons/[lessonId]/complete/route.ts
 * @description Toggles lesson completion status and recalculates course progress.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { toggleLessonComplete } from "@/services/course.service";

export async function POST(
  req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const completed = typeof body.completed === "boolean" ? body.completed : true;

    const result = await toggleLessonComplete(params.lessonId, session.sub, completed);

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    const status = error.message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json(
      { success: false, error: { code: "COMPLETE_ERROR", message: error.message } },
      { status }
    );
  }
}
