/**
 * @module src/app/api/auth/resend-verification/route.ts
 * @description Allows an authenticated user with an unverified email to request a fresh
 * 24-hour verification link sent via Zoho Mail.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import {
  dispatchVerificationEmail,
  resolveAppOriginFromRequest,
} from "@/lib/auth-tokens";

export async function POST(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }

    const clientIp = getClientIp(req);
    const rateCheck = await checkRateLimitAsync(
      `resend-verify:${session.sub}:${clientIp}`,
      3,
      900_000
    );
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Please wait ${rateCheck.retryAfterSeconds} seconds before requesting another verification link.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, fullName: true, emailVerified: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Account not found" } },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: true,
        data: {
          alreadyVerified: true,
          message: "Your email address is already verified.",
        },
      });
    }

    const origin = resolveAppOriginFromRequest(req);
    const result = await dispatchVerificationEmail({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      origin,
    });

    if (!result.sent && !result.skipped) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "EMAIL_DISPATCH_FAILED",
            message: "Unable to send verification email right now. Please try again shortly.",
          },
        },
        { status: 502 }
      );
    }

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "EMAIL_VERIFICATION_SENT",
      targetType: "User",
      targetId: user.id,
      metadata: { sent: result.sent, skipped: Boolean(result.skipped) },
      req,
    });

    return NextResponse.json({
      success: true,
      data: {
        sent: result.sent,
        skipped: Boolean(result.skipped),
        message: result.sent
          ? `Verification link sent to ${user.email}.`
          : "Verification email generated (SMTP disabled in this local environment).",
      },
    });
  } catch (error) {
    return handleApiError(
      error,
      "RESEND_VERIFICATION_ERROR",
      "Unable to send verification email"
    );
  }
}
