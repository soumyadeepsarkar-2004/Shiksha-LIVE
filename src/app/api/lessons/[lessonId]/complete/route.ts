/**
 * @module src/app/api/lessons/[lessonId]/complete/route.ts
 * @description Toggles lesson completion status (enforcing admin video watch-time eligibility gates) and recalculates course progress.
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
    if (error instanceof Error && error.message.startsWith("WATCH_TIME_REQUIRED:")) {
      const [, reqStr, curStr] = error.message.split(":");
      const requiredWatchPct = Number(reqStr) || 0;
      const watchedPct = Number(curStr) || 0;
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "WATCH_TIME_REQUIRED",
            message: `Watch at least ${requiredWatchPct}% of this lecture video before marking complete (${watchedPct}% recorded).`,
            requiredWatchPct,
            watchedPct,
          },
        },
        { status: 403 }
      );
    }
    return handleApiError(error, "COMPLETE_ERROR", "Unable to update lesson progress");
  }
}
