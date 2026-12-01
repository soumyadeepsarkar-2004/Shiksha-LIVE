/**
 * @module src/app/api/lessons/[lessonId]/complete/route.ts
 * @description Toggles lesson completion status and recalculates course progress.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { toggleLessonComplete } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

export async function POST(
  req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const session = await requireUser();
    const body = await req.json().catch(() => ({}));
    const completed = typeof body.completed === "boolean" ? body.completed : true;

    const result = await toggleLessonComplete(params.lessonId, session.sub, completed);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error, "COMPLETE_ERROR", "Unable to update lesson progress");
  }
}
