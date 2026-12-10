/**
 * @module src/app/api/auth/reset-password/route.ts
 * @description Atomically consumes a valid single-use reset token, updates bcrypt password,
 * bumps tokenVersion to revoke all prior sessions, and notifies the user via Zoho Mail.
 */
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { AUTH_COOKIE_NAME, invalidateUserSessionCache } from "@/lib/auth";
import { resetPasswordSchema } from "@/validations/auth.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { sendTransactionalEmail } from "@/lib/email";
import { AUTH_TOKEN_TYPES, findValidAuthToken } from "@/lib/auth-tokens";
import { logStructuredEvent } from "@/lib/logger";

const INVALID_TOKEN_MESSAGE = "This password reset link is invalid or has expired. Please request a new one.";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = await checkRateLimitAsync(`reset-ip:${clientIp}`, 10, 900_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many reset attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const record = await findValidAuthToken(parsed.data.token, AUTH_TOKEN_TYPES.PASSWORD_RESET);
    if (!record) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_OR_EXPIRED_TOKEN", message: INVALID_TOKEN_MESSAGE },
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const updated = await prisma.$transaction(async (tx) => {
      const claim = await tx.authToken.updateMany({
        where: { id: record.id, usedAt: null },
        data: { usedAt: now },
      });
      if (claim.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: record.userId },
        data: {
          passwordHash,
          tokenVersion: { increment: 1 },
          ...(record.user.emailVerified
            ? {}
            : { emailVerified: true, emailVerifiedAt: now }),
        },
      });
      return true;
    });

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_OR_EXPIRED_TOKEN", message: INVALID_TOKEN_MESSAGE },
        },
        { status: 400 }
      );
    }

    await invalidateUserSessionCache(record.userId);

    try {
      await sendTransactionalEmail({
        to: record.user.email,
        recipientName: record.user.fullName,
        subject: "Your SikshaLive password was changed",
        title: "Password Updated Successfully",
        message:
          "Your SikshaLive account password has just been updated and all previous sessions were signed out.\n\nIf you did not make this change, please contact support immediately.",
        linkPathOrUrl: "/login",
        ctaLabel: "Sign In",
        channel: "official",
      });
    } catch (emailErr) {
      logStructuredEvent("warn", "PASSWORD_RESET_EMAIL_FAILED", {
        userId: record.user.id,
        error: emailErr instanceof Error ? emailErr.message : String(emailErr),
      });
    }

    await recordAuditLog({
      actorId: record.user.id,
      actorEmail: record.user.email,
      action: "PASSWORD_RESET_COMPLETED",
      targetType: "User",
      targetId: record.user.id,
      req,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        message: "Password updated successfully. You can now sign in with your new password.",
      },
    });
    response.cookies.delete(AUTH_COOKIE_NAME);
    return response;
  } catch (error) {
    return handleApiError(error, "RESET_PASSWORD_ERROR", "Unable to reset password right now");
  }
}
