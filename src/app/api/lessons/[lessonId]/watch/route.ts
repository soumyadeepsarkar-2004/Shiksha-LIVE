/**
 * @module src/app/api/lessons/[lessonId]/watch/route.ts
 * @description Records highest verified video watch percentage on existing LessonProgress row.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { recordLessonWatchProgress } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

const WatchPayloadSchema = z.object({
  watchedPct: z.number().min(0).max(100),
});

export async function POST(
  req: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const session = await requireUser();
    const body = await req.json().catch(() => ({}));
    const parsed = WatchPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const result = await recordLessonWatchProgress(
      params.lessonId,
      session.sub,
      parsed.data.watchedPct
    );
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error, "WATCH_PROGRESS_ERROR", "Unable to record video watch progress");
  }
}
