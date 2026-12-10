/**
 * @module src/app/api/auth/google/callback/route.ts
 * @description Verifies Google OAuth 2.0 callback, exchanges code + PKCE verifier, upserts Student account, and issues standard HS256 JWT cookie.
 */
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  AUTH_COOKIE_NAME,
  GOOGLE_OAUTH_COOKIE,
  resolveRequestOrigin,
  sanitizeRedirectPath,
  signToken,
  verifyOAuthStateToken,
} from "@/lib/auth";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { sendWelcomeNotifications } from "@/services/notification.service";
import { recordDailyStudyCheckIn } from "@/lib/study-activity";
import { logStructuredEvent } from "@/lib/logger";
import { captureServerException } from "@/lib/posthog-server";
import {
  ensureUserReferralCode,
  notifyReferrerOfSignup,
  resolveReferrerByCode,
} from "@/lib/referral";

function redirectWithError(origin: string, code: string) {
  const res = NextResponse.redirect(new URL(`/login?oauth_error=${encodeURIComponent(code)}`, origin));
  res.cookies.delete(GOOGLE_OAUTH_COOKIE);
  return res;
}

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req);

  try {
    const clientIp = getClientIp(req);
    const rl = await checkRateLimitAsync(`oauth:google:${clientIp}`, 15, 60000);
    if (!rl.allowed) {
      return redirectWithError(origin, "rate_limited");
    }

    const oauthError = req.nextUrl.searchParams.get("error");
    if (oauthError) {
      return redirectWithError(origin, "access_denied");
    }

    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const stateCookie = req.cookies.get(GOOGLE_OAUTH_COOKIE)?.value;

    if (!code || !state || !stateCookie) {
      return redirectWithError(origin, "invalid_oauth_state");
    }

    const verifiedState = await verifyOAuthStateToken(stateCookie);
    if (!verifiedState || verifiedState.state !== state) {
      return redirectWithError(origin, "invalid_oauth_state");
    }

    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      return redirectWithError(origin, "google_not_configured");
    }

    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifiedState.codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(origin, "token_exchange_failed");
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.access_token;
    if (!accessToken) {
      return redirectWithError(origin, "token_exchange_failed");
    }

    const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      return redirectWithError(origin, "profile_fetch_failed");
    }

    const profile = await profileRes.json();
    const email = typeof profile?.email === "string" ? profile.email.trim().toLowerCase() : "";
    const emailVerified = Boolean(profile?.email_verified);

    if (!email || !emailVerified) {
      return redirectWithError(origin, "unverified_email");
    }

    const fallbackName = email.split("@")[0] || "Siksha Scholar";
    const fullName =
      typeof profile?.name === "string" && profile.name.trim().length >= 2
        ? profile.name.trim().slice(0, 80)
        : fallbackName;

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // High-entropy random password hash for OAuth-provisioned accounts
      const randomSecret = crypto.randomBytes(32).toString("hex");
      const passwordHash = await bcrypt.hash(randomSecret, 12);
      const referrer = verifiedState.ref
        ? await resolveReferrerByCode(verifiedState.ref)
        : null;
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          passwordHash,
          role: "STUDENT",
          emailVerified: true,
          emailVerifiedAt: new Date(),
          ...(referrer ? { referredById: referrer.id } : {}),
        },
      });
      try {
        await ensureUserReferralCode(user.id, user.fullName);
      } catch {
        // Non-blocking
      }
      if (referrer) {
        await notifyReferrerOfSignup(referrer.id, user.fullName);
      }
      try {
        await sendWelcomeNotifications(user.id, user.fullName);
      } catch (notifErr) {
        logStructuredEvent("warn", "OAUTH_WELCOME_NOTIFICATION_FAILED", {
          error: notifErr instanceof Error ? notifErr.message : String(notifErr),
        });
      }
    } else if (!user.emailVerified) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true, emailVerifiedAt: new Date() },
      });
    }

    const jwtToken = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role as "STUDENT" | "ADMIN",
      fullName: user.fullName,
      tokenVersion: user.tokenVersion,
    });

    await recordDailyStudyCheckIn(user.id, "LOGIN");

    const safeRedirect = sanitizeRedirectPath(verifiedState.redirect);
    const destination = safeRedirect || (user.role === "ADMIN" ? "/admin" : "/dashboard");

    const response = NextResponse.redirect(new URL(destination, origin));
    response.cookies.delete(GOOGLE_OAUTH_COOKIE);
    response.cookies.set(AUTH_COOKIE_NAME, jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    logStructuredEvent("error", "GOOGLE_OAUTH_CALLBACK_ERROR", {
      error: err instanceof Error ? err.message : String(err),
    });
    void captureServerException(err, { code: "GOOGLE_OAUTH_CALLBACK_ERROR" });
    return redirectWithError(origin, "oauth_failed");
  }
}
