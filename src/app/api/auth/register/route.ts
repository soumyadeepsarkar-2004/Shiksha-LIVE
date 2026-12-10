/**
 * @module src/app/api/auth/register/route.ts
 * @description Registers a new student account with sliding-window rate limiting.
 * Protects platform from spam registrations and bot attacks.
 */
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { registerSchema } from "@/validations/auth.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { enforceAltchaRequest } from "@/lib/altcha";
import { sendWelcomeNotifications } from "@/services/notification.service";
import {
  dispatchVerificationEmail,
  resolveAppOriginFromRequest,
} from "@/lib/auth-tokens";
import { recordDailyStudyCheckIn } from "@/lib/study-activity";
import { logStructuredEvent } from "@/lib/logger";
import {
  ensureUserReferralCode,
  notifyReferrerOfSignup,
  resolveReferrerByCode,
} from "@/lib/referral";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    // Limit to 5 registrations per 10 minutes per IP
    const rateCheck = await checkRateLimitAsync(`register:${clientIp}`, 5, 600000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many registration attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json();
    const captchaDenied = await enforceAltchaRequest(body);
    if (captchaDenied) return captchaDenied;

    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const { fullName, email, password, referralCode } = parsed.data;

    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: "EMAIL_EXISTS", message: "An account with this email already exists" } },
        { status: 409 }
      );
    }

    const referrer = referralCode ? await resolveReferrerByCode(referralCode) : null;

    // Hash password with bcrypt cost factor 12
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        fullName,
        email: email.toLowerCase(),
        passwordHash,
        role: "STUDENT",
        ...(referrer ? { referredById: referrer.id } : {}),
      },
    });

    try {
      await ensureUserReferralCode(user.id, user.fullName);
    } catch {
      // Non-blocking: lazily created on dashboard if needed
    }

    if (referrer) {
      await notifyReferrerOfSignup(referrer.id, user.fullName);
    }

    try {
      await sendWelcomeNotifications(user.id, user.fullName);
    } catch (notifErr) {
      logStructuredEvent("warn", "REGISTER_WELCOME_NOTIFICATION_FAILED", {
        userId: user.id,
        error: notifErr instanceof Error ? notifErr.message : String(notifErr),
      });
    }

    await recordDailyStudyCheckIn(user.id, "REGISTER");

    try {
      await dispatchVerificationEmail({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        origin: resolveAppOriginFromRequest(req),
      });
    } catch (verifyErr) {
      logStructuredEvent("warn", "REGISTER_VERIFICATION_EMAIL_FAILED", {
        userId: user.id,
        error: verifyErr instanceof Error ? verifyErr.message : String(verifyErr),
      });
    }

    // Mint session JWT
    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: "STUDENT",
      fullName: user.fullName,
      tokenVersion: user.tokenVersion,
    });

    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            emailVerified: user.emailVerified,
          },
        },
      },
      { status: 201 }
    );

    // Set secure HTTP-only cookie
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    return handleApiError(error, "REGISTER_ERROR", "Unable to create account right now");
  }
}
