/**
 * @module src/app/api/ambassadors/apply/route.ts
 * @description Public 1st-Year Campus Ambassador & Class Representative (CR) Partner Application API.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ambassadorApplicationSchema } from "@/validations/outreach.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { enforceAltchaRequest } from "@/lib/altcha";
import { handleApiError } from "@/lib/api-error";
import { notifyAdmins } from "@/services/notification.service";
import { sendTransactionalEmail } from "@/lib/email";
import { logStructuredEvent } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = await checkRateLimitAsync(`ambassador-apply:${ip}`, 5, 600_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many applications from this IP. Please try again in ${rl.retryAfterSeconds}s.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const captchaDenied = await enforceAltchaRequest(body);
    if (captchaDenied) return captchaDenied;

    const parsed = ambassadorApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid application details",
          },
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.toLowerCase();

    const application = await prisma.outreachLead.create({
      data: {
        leadType: "CAMPUS_AMBASSADOR",
        fullName: data.fullName,
        email: normalizedEmail,
        phoneWhatsapp: data.phoneWhatsapp,
        collegeName: data.collegeName,
        semesterBranch: data.semesterBranch,
        optInEmails: data.optInEmails,
        notes: data.notes || null,
      },
    });

    try {
      await notifyAdmins({
        title: `New Campus CR Application: ${data.collegeName}`,
        message: `${data.fullName} (${data.semesterBranch}, WhatsApp: ${data.phoneWhatsapp}) applied to represent ${data.collegeName}.`,
        type: "system",
        linkUrl: "/admin/operations",
      });

      await sendTransactionalEmail({
        to: normalizedEmail,
        recipientName: data.fullName,
        subject: `Campus Ambassador Application Received (${data.collegeName}) | SikshaLive`,
        title: `Welcome to SikshaLive Campus Partners!`,
        message: `We have received your Campus Ambassador / CR Partner application for ${data.collegeName} (${data.semesterBranch}).\n\nYou can start right away:\n1. Sign up free at /register to unlock your personal Campus Invite link on /dashboard#referral.\n2. Every batchmate who joins via your invite awards you +50 XP on the Weekly Campus Sprint Leaderboard.\n3. Our faculty outreach team will review your campus reach and send Pro scholarship coupons for your batch!`,
        linkPathOrUrl: "/dashboard#referral",
        ctaLabel: "Open My Campus Invite Link",
      });
    } catch (err) {
      logStructuredEvent("warn", "AMBASSADOR_NOTIFY_FAILED", {
        applicationId: application.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          applicationId: application.id,
          message:
            "Application submitted! Sign in or register to grab your instant Campus Invite link on your Dashboard.",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "AMBASSADOR_APPLY_ERROR", "Unable to submit application");
  }
}
