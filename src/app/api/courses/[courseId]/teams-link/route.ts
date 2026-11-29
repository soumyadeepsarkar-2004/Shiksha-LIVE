/**
 * @module src/app/api/courses/[courseId]/teams-link/route.ts
 * @description Provides protected Microsoft Teams live class URL exclusively to enrolled students.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();

    // Verify student has active enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.sub,
          courseId: params.courseId,
        },
      },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Only enrolled students can access Microsoft Teams live links" } },
        { status: 403 }
      );
    }

    const schedule = await prisma.teamsSchedule.findUnique({
      where: { courseId: params.courseId },
    });

    if (!schedule || !schedule.isActive) {
      return NextResponse.json(
        { success: false, error: { code: "NO_ACTIVE_SESSION", message: "No active Microsoft Teams session configured" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        sessionTitle: schedule.sessionTitle,
        teamsMeetingUrl: schedule.teamsMeetingUrl,
        scheduledAt: schedule.scheduledAt,
        notes: schedule.notes,
      },
    });
  } catch (error: any) {
    const status = error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      { success: false, error: { code: "TEAMS_LINK_ERROR", message: error.message } },
      { status }
    );
  }
}
