/**
 * @module src/app/api/auth/login/route.ts
 * @description Verifies user credentials in constant-time with sliding-window rate limiting.
 * Prevents credential stuffing, brute force, and timing-based user enumeration.
 */
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { loginSchema } from "@/validations/auth.schema";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { handleApiError } from "@/lib/api-error";
import { recordDailyStudyCheckIn } from "@/lib/study-activity";
import { enforceTurnstileRequest } from "@/lib/turnstile";

// Constant-time dummy hash to normalize CPU latency when user does not exist
const DUMMY_HASH = "$2a$12$e8MrNpZt5s.5Xk5O4n4c7OKU3jXqL2eG7Z3P7r6kO8X9v1w2y3z4.";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    // Enforce 10 login attempts per 60 seconds per IP
    const rateCheck = await checkRateLimitAsync(`login:${clientIp}`, 10, 60000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many login attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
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
    const captchaDenied = await enforceTurnstileRequest(req, body);
    if (captchaDenied) return captchaDenied;

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Constant-time execution: run bcrypt even if user not found to prevent timing enumeration
    const targetHash = user ? user.passwordHash : DUMMY_HASH;
    const isValid = await bcrypt.compare(password, targetHash);

    if (!user || !isValid) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } },
        { status: 401 }
      );
    }

    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role as any,
      fullName: user.fullName,
      tokenVersion: user.tokenVersion,
    });

    const redirectUrl = user.role === "ADMIN" ? "/admin" : "/dashboard";

    await recordDailyStudyCheckIn(user.id, "LOGIN");

    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
          },
          redirectUrl,
        },
      },
      { status: 200 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return handleApiError(error, "LOGIN_ERROR", "Unable to sign in right now");
  }
}
