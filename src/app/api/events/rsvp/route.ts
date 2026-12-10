/**
 * @module src/app/api/events/rsvp/route.ts
 * @description Public Sunday Free Masterclass & Exam Survival Doubt Marathon RSVP endpoint.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { eventRsvpSchema } from "@/validations/outreach.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { enforceAltchaRequest } from "@/lib/altcha";
import { handleApiError } from "@/lib/api-error";
import { notifyAdmins } from "@/services/notification.service";
import { sendTransactionalEmail } from "@/lib/email";
import { logStructuredEvent } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = await checkRateLimitAsync(`event-rsvp:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many requests. Please try again in ${rl.retryAfterSeconds}s.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const captchaDenied = await enforceAltchaRequest(body);
    if (captchaDenied) return captchaDenied;

    const parsed = eventRsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid RSVP details",
          },
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.toLowerCase();

    let targetEvent = null;
    if (data.eventId && data.eventId !== "STANDING_SUNDAY" && data.eventId !== "EXAM_SURVIVAL_WAITLIST") {
      targetEvent = await prisma.liveEvent.findFirst({
        where: { id: data.eventId, isPublished: true },
        select: { id: true, title: true, scheduledAt: true, meetingUrl: true },
      });
    }

    const lead = await prisma.outreachLead.create({
      data: {
        leadType: "EVENT_RSVP",
        fullName: data.fullName,
        email: normalizedEmail,
        phoneWhatsapp: data.phoneWhatsapp || null,
        collegeName: data.collegeName || null,
        semesterBranch: data.semesterBranch || null,
        eventId: targetEvent?.id || null,
        optInEmails: data.optInEmails,
        notes:
          data.eventId === "EXAM_SURVIVAL_WAITLIST"
            ? "Requested Exam Survival Doubt Marathon & PYQ Sprint reminder"
            : data.eventId === "STANDING_SUNDAY"
            ? "Reserved seat for Sunday Free Live Masterclass"
            : null,
      },
    });

    const eventLabel =
      targetEvent?.title ||
      (data.eventId === "EXAM_SURVIVAL_WAITLIST"
        ? "Pre-Exam Survival Doubt Marathon & PYQ Sprint"
        : "Sunday Free Live Masterclass (1st-Year Orientation)");

    try {
      await notifyAdmins({
        title: `New Masterclass RSVP: ${data.fullName}`,
        message: `${data.fullName} (${normalizedEmail}${data.collegeName ? `, ${data.collegeName}` : ""}) reserved a seat for ${eventLabel}.`,
        type: "system",
        linkUrl: "/admin/operations",
      });

      await sendTransactionalEmail({
        to: normalizedEmail,
        recipientName: data.fullName,
        subject: `Seat Reserved: ${eventLabel} | SikshaLive`,
        title: `Your Seat Is Reserved!`,
        message: `Thank you for registering for "${eventLabel}".\n\nBefore the session starts:\n1. Create your free student account & claim your Scholar ID Pass at /id-card.\n2. Invite your batchmates from /dashboard#referral to earn +50 XP each on the Weekly Campus Sprint Leaderboard.\n3. Watch for our exclusive end-of-session Pro Batch scholarship coupon drop!`,
        linkPathOrUrl: targetEvent?.meetingUrl || "/masterclasses",
        ctaLabel: targetEvent?.meetingUrl ? "Save Session Join Link" : "View Masterclass Hub",
      });
    } catch (err) {
      logStructuredEvent("warn", "EVENT_RSVP_NOTIFY_FAILED", {
        leadId: lead.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          leadId: lead.id,
          eventLabel,
          message: `Seat confirmed for ${eventLabel}! Check ${normalizedEmail} for your invite details.`,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "EVENT_RSVP_ERROR", "Unable to reserve seat right now");
  }
}
