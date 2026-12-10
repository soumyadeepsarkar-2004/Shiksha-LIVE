/**
 * @module src/app/api/admin/outreach/route.ts
 * @description Admin API for listing Campus Ambassador applications, Masterclass RSVPs, LiveEvents, and Opt-In counts.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const [events, leads, optInLeadCount, verifiedStudentCount] = await Promise.all([
      prisma.liveEvent.findMany({
        orderBy: { scheduledAt: "asc" },
        include: {
          targetCourse: { select: { id: true, title: true, batchTag: true, slug: true } },
          _count: { select: { rsvps: true } },
        },
        take: 50,
      }),
      prisma.outreachLead.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          event: { select: { id: true, title: true } },
        },
        take: 100,
      }),
      prisma.outreachLead.count({
        where: { optInEmails: true },
      }),
      prisma.user.count({
        where: { role: "STUDENT", emailVerified: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        events,
        leads,
        counts: {
          totalEvents: events.length,
          totalLeads: leads.length,
          ambassadorApplications: leads.filter((l) => l.leadType === "CAMPUS_AMBASSADOR").length,
          eventRsvps: leads.filter((l) => l.leadType === "EVENT_RSVP").length,
          optInLeads: optInLeadCount,
          verifiedStudents: verifiedStudentCount,
        },
      },
    });
  } catch (error) {
    return handleApiError(error, "ADMIN_OUTREACH_LIST_ERROR", "Unable to load outreach data");
  }
}
