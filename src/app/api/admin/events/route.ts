/**
 * @module src/app/api/admin/events/route.ts
 * @description Admin API for listing and publishing Sunday Live Masterclasses & Exam Survival Doubt Marathons.
 */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createLiveEventSchema } from "@/validations/outreach.schema";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";

export const dynamic = "force-dynamic";

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${base || "masterclass"}-${crypto.randomBytes(2).toString("hex")}`;
}

export async function GET() {
  try {
    await requireAdmin();
    const events = await prisma.liveEvent.findMany({
      orderBy: { scheduledAt: "asc" },
      include: {
        targetCourse: { select: { id: true, title: true, batchTag: true } },
        _count: { select: { rsvps: true } },
      },
    });
    return NextResponse.json({ success: true, data: { events } });
  } catch (error) {
    return handleApiError(error, "ADMIN_EVENTS_LIST_ERROR", "Unable to list live events");
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const raw = await req.json();
    const parsed = createLiveEventSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid live event fields",
          },
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const event = await prisma.liveEvent.create({
      data: {
        slug: slugifyTitle(d.title),
        title: d.title,
        eventType: d.eventType,
        speakerName: d.speakerName,
        description: d.description,
        scheduledAt: new Date(d.scheduledAt),
        durationMin: d.durationMin,
        meetingUrl: d.meetingUrl || null,
        promoCouponCode: d.promoCouponCode ? d.promoCouponCode.toUpperCase() : null,
        targetCourseId: d.targetCourseId || null,
        isPublished: true,
      },
    });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "CREATE_LIVE_EVENT",
      targetType: "LiveEvent",
      targetId: event.id,
      metadata: { title: event.title, eventType: event.eventType },
      req,
    });

    return NextResponse.json({ success: true, data: { event } }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "ADMIN_EVENT_CREATE_ERROR", "Unable to create live event");
  }
}
