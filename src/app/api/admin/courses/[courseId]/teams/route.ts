/**
 * @module src/app/api/admin/courses/[courseId]/teams/route.ts
 * @description Upserts Microsoft Teams live schedule for a course.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { teamsScheduleSchema } from "@/validations/course.schema";
import { upsertTeamsSchedule } from "@/services/admin.service";
import { handleApiError } from "@/lib/api-error";

export async function PUT(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = teamsScheduleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const schedule = await upsertTeamsSchedule(params.courseId, parsed.data);

    return NextResponse.json({ success: true, data: { schedule } });
  } catch (error) {
    return handleApiError(error, "TEAMS_SCHEDULE_ERROR", "Unable to update live schedule");
  }
}
