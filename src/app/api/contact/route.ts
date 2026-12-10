/**
 * @module src/app/api/contact/route.ts
 * @description Rate-limited public Contact & User Feedback API with PostgreSQL persistence and admin alerting.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { notifyAdmins } from "@/services/notification.service";
import { sendTransactionalEmail } from "@/lib/email";
import { enforceAltchaRequest } from "@/lib/altcha";
import { logStructuredEvent } from "@/lib/logger";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  category: z.enum(["support", "feedback", "partnership", "grievance"]).default("feedback"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    const rl = await checkRateLimitAsync(`contact:${ip}`, 5, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many requests. Please wait ${rl.retryAfterSeconds}s before trying again.`,
          },
        },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const captchaDenied = await enforceAltchaRequest(raw);
    if (captchaDenied) return captchaDenied;

    const parsed = ContactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_INPUT",
            message: parsed.error.issues[0]?.message || "Invalid contact submission",
          },
        },
        { status: 400 }
      );
    }

    const { name, email, category, subject, message } = parsed.data;

    const submission = await prisma.contactFeedback.create({
      data: { name, email, category, subject, message },
    });

    const referenceId = submission.id.slice(-8).toUpperCase();

    // Notify admin accounts in-app & via transactional email
    try {
      await notifyAdmins({
        title: `New ${category.toUpperCase()} Message: ${subject.slice(0, 60)}`,
        message: `From ${name} (${email}): ${message.slice(0, 140)}`,
        type: "system",
        linkUrl: "/admin/queries",
      });

      await sendTransactionalEmail({
        to: email,
        recipientName: name,
        channel: "support",
        subject: `[SikshaLive Support #${referenceId}] We received your message`,
        title: `Support Ticket #${referenceId} Received`,
        message: `Thank you for reaching out regarding "${subject}". Our support team will review your ${category} inquiry and respond within 24–48 business hours.`,
        linkPathOrUrl: "/contact",
        ctaLabel: "Visit Support Desk",
      });
    } catch (notifErr) {
      logStructuredEvent("warn", "CONTACT_CONFIRMATION_FAILED", {
        referenceId,
        error: notifErr instanceof Error ? notifErr.message : String(notifErr),
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          referenceId,
          createdAt: submission.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "CONTACT_SUBMIT_ERROR", "Unable to submit message right now");
  }
}

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Admin access required" } },
        { status: 403 }
      );
    }

    const items = await prisma.contactFeedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return handleApiError(error, "CONTACT_LIST_ERROR", "Unable to fetch submissions");
  }
}

const UpdateContactStatusSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["OPEN", "REVIEWED"]),
});

export async function PATCH(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Admin access required" } },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = UpdateContactStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid contact ticket update",
          },
        },
        { status: 400 }
      );
    }

    const updated = await prisma.contactFeedback.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return handleApiError(error, "CONTACT_UPDATE_ERROR", "Unable to update contact ticket");
  }
}
