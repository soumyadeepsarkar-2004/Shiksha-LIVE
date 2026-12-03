/**
 * @module src/app/api/auth/verify-email/route.ts
 * @description Consumes single-use email verification tokens via POST (protecting against
 * GET pre-fetch link scanners) and updates User.emailVerified cleanly.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyEmailSchema } from "@/validations/auth.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { AUTH_TOKEN_TYPES, findValidAuthToken } from "@/lib/auth-tokens";

const INVALID_VERIFY_MESSAGE =
  "This verification link is invalid or has expired. Sign in to request a fresh verification email from your profile.";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = await checkRateLimitAsync(`verify-email:${clientIp}`, 15, 900_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many verification attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const parsed = verifyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const record = await findValidAuthToken(
      parsed.data.token,
      AUTH_TOKEN_TYPES.EMAIL_VERIFICATION
    );
    if (!record) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_OR_EXPIRED_TOKEN", message: INVALID_VERIFY_MESSAGE },
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const verified = await prisma.$transaction(async (tx) => {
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
          emailVerified: true,
          emailVerifiedAt: record.user.emailVerified ? undefined : now,
        },
      });
      return true;
    });

    if (!verified) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_OR_EXPIRED_TOKEN", message: INVALID_VERIFY_MESSAGE },
        },
        { status: 400 }
      );
    }

    await recordAuditLog({
      actorId: record.user.id,
      actorEmail: record.user.email,
      action: "EMAIL_VERIFIED",
      targetType: "User",
      targetId: record.user.id,
      req,
    });

    return NextResponse.json({
      success: true,
      data: {
        email: record.user.email,
        emailVerified: true,
        message: "Your email address has been verified.",
      },
    });
  } catch (error) {
    return handleApiError(error, "VERIFY_EMAIL_ERROR", "Unable to verify email right now");
  }
}
