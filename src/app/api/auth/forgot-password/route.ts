/**
 * @module src/app/api/auth/forgot-password/route.ts
 * @description Issues time-limited (30m) password reset links via Zoho Mail without
 * revealing whether an email address is registered (zero account enumeration).
 */
import { createHash } from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { forgotPasswordSchema } from "@/validations/auth.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { enforceTurnstileRequest } from "@/lib/turnstile";
import {
  dispatchPasswordResetEmail,
  resolveAppOriginFromRequest,
} from "@/lib/auth-tokens";

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for that email address, a password reset link has been sent.";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const ipRate = await checkRateLimitAsync(`forgot-ip:${clientIp}`, 6, 900_000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many reset requests. Please try again in ${ipRate.retryAfterSeconds} seconds.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipRate.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const captchaDenied = await enforceTurnstileRequest(req, body);
    if (captchaDenied) return captchaDenied;

    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const emailDigest = createHash("sha256").update(normalizedEmail).digest("hex").slice(0, 16);
    const emailRate = await checkRateLimitAsync(`forgot-email:${emailDigest}`, 3, 900_000);
    if (!emailRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Please wait ${emailRate.retryAfterSeconds} seconds before requesting another link for this email.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(emailRate.retryAfterSeconds) },
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, fullName: true },
    });

    if (user) {
      const origin = resolveAppOriginFromRequest(req);
      const emailResult = await dispatchPasswordResetEmail({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        origin,
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "PASSWORD_RESET_REQUESTED",
        targetType: "User",
        targetId: user.id,
        metadata: { dispatched: emailResult.sent, skipped: Boolean(emailResult.skipped) },
        req,
      });
    }

    return NextResponse.json({
      success: true,
      data: { message: GENERIC_SUCCESS_MESSAGE },
    });
  } catch (error) {
    return handleApiError(error, "FORGOT_PASSWORD_ERROR", "Unable to process password reset request");
  }
}
