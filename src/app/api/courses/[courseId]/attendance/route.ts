/**
 * @module src/app/api/courses/[courseId]/attendance/route.ts
 * @description Logs live Microsoft Teams class attendance for enrolled students and surfaces
 * verified cohort attendance counts.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { toCalendarDateKey } from "@/lib/streak";
import { recordDailyStudyCheckIn } from "@/lib/study-activity";

export async function GET(
  _req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.sub, courseId: params.courseId } },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Enrollment required" } },
        { status: 403 }
      );
    }

    const todayKey = toCalendarDateKey(new Date(), "Asia/Kolkata");
    const myRecords = await prisma.liveAttendance.findMany({
      where: { userId: session.sub, courseId: params.courseId },
      orderBy: { joinedAt: "desc" },
      take: 30,
    });

    const attendedToday = myRecords.some((r) => r.sessionDate === todayKey);

    let adminRecentAttendance: Array<{
      id: string;
      sessionTitle: string;
      sessionDate: string;
      joinedAt: Date;
      user: { fullName: string; email: string };
    }> | undefined;

    if (session.role === "ADMIN") {
      adminRecentAttendance = await prisma.liveAttendance.findMany({
        where: { courseId: params.courseId },
        orderBy: { joinedAt: "desc" },
        take: 50,
        include: { user: { select: { fullName: true, email: true } } },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        attendanceCount: myRecords.length,
        attendedToday,
        records: myRecords,
        ...(adminRecentAttendance ? { adminRecentAttendance } : {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "ATTENDANCE_FETCH_ERROR", "Unable to load live attendance");
  }
}

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.sub, courseId: params.courseId } },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Only enrolled scholars can mark live attendance" } },
        { status: 403 }
      );
    }

    const schedule = await prisma.teamsSchedule.findUnique({
      where: { courseId: params.courseId },
      select: { sessionTitle: true, isActive: true },
    });

    if (!schedule || !schedule.isActive) {
      return NextResponse.json(
        { success: false, error: { code: "NO_ACTIVE_SESSION", message: "No active live session scheduled" } },
        { status: 404 }
      );
    }

    const now = new Date();
    const sessionDate = toCalendarDateKey(now, "Asia/Kolkata");

    const record = await prisma.liveAttendance.upsert({
      where: {
        userId_courseId_sessionDate: {
          userId: session.sub,
          courseId: params.courseId,
          sessionDate,
        },
      },
      update: {
        sessionTitle: schedule.sessionTitle,
      },
      create: {
        userId: session.sub,
        courseId: params.courseId,
        sessionTitle: schedule.sessionTitle,
        sessionDate,
      },
    });

    await recordDailyStudyCheckIn(session.sub, "ATTENDANCE", now);

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "LIVE_CLASS_ATTENDANCE_MARKED",
      targetType: "Course",
      targetId: params.courseId,
      metadata: { sessionDate, sessionTitle: schedule.sessionTitle },
      req,
    });

    const attendanceCount = await prisma.liveAttendance.count({
      where: { userId: session.sub, courseId: params.courseId },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          record,
          attendedToday: true,
          attendanceCount,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "ATTENDANCE_LOG_ERROR", "Unable to mark live class attendance");
  }
}
