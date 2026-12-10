/**
 * @module src/app/api/admin/outreach/dispatch/route.ts
 * @description Admin opt-in outreach campaign dispatcher (strictly verified / opted-in recipients only).
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dispatchOutreachEmailSchema } from "@/validations/outreach.schema";
import { isEmailConfigured, sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { recordAuditLog } from "@/lib/audit";

const MAX_CAMPAIGN_BATCH = 50;

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const rl = await checkRateLimitAsync(`admin-outreach:${admin.sub}`, 6, 300_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Campaign dispatch cooldown active. Retry in ${rl.retryAfterSeconds}s.`,
          },
        },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = dispatchOutreachEmailSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid campaign payload",
          },
        },
        { status: 400 }
      );
    }

    const { audience, eventId, subject, title, message, ctaPathOrUrl, ctaLabel } = parsed.data;
    const recipientMap = new Map<string, string>();

    if (audience === "all_verified_students") {
      const students = await prisma.user.findMany({
        where: { role: "STUDENT", emailVerified: true },
        select: { email: true, fullName: true },
        orderBy: { createdAt: "desc" },
        take: MAX_CAMPAIGN_BATCH,
      });
      for (const s of students) {
        recipientMap.set(s.email.toLowerCase(), s.fullName);
      }
    } else {
      const leads = await prisma.outreachLead.findMany({
        where: {
          optInEmails: true,
          ...(audience === "event_rsvps" ? { leadType: "EVENT_RSVP" } : {}),
          ...(eventId ? { eventId } : {}),
        },
        select: { email: true, fullName: true },
        orderBy: { createdAt: "desc" },
        take: MAX_CAMPAIGN_BATCH,
      });
      for (const l of leads) {
        recipientMap.set(l.email.toLowerCase(), l.fullName);
      }
    }

    const recipients = Array.from(recipientMap.entries());
    if (recipients.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          attempted: 0,
          sent: 0,
          smtpConfigured: isEmailConfigured("official"),
          message: "No matching opted-in or verified recipients found for this segment yet.",
        },
      });
    }

    const smtpConfigured = isEmailConfigured("official");
    let sentCount = 0;

    if (smtpConfigured) {
      for (const [email, name] of recipients) {
        const res = await sendTransactionalEmail({
          to: email,
          recipientName: name,
          subject,
          title,
          message,
          linkPathOrUrl: ctaPathOrUrl || "/courses",
          ctaLabel: ctaLabel || "Explore SikshaLive",
        });
        if (res.sent) sentCount += 1;
      }
    }

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "DISPATCH_OUTREACH_CAMPAIGN",
      targetType: "OutreachCampaign",
      targetId: audience,
      metadata: {
        audience,
        attempted: recipients.length,
        sent: sentCount,
        smtpConfigured,
        subject,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      data: {
        attempted: recipients.length,
        sent: sentCount,
        smtpConfigured,
        message: smtpConfigured
          ? `Delivered campaign to ${sentCount}/${recipients.length} opted-in recipients.`
          : `SMTP relay is not configured locally; previewed ${recipients.length} eligible recipients safely.`,
      },
    });
  } catch (error) {
    return handleApiError(error, "ADMIN_OUTREACH_DISPATCH_ERROR", "Unable to dispatch campaign");
  }
}
