/**
 * @module src/app/api/auth/google/route.ts
 * @description Initiates Google OAuth 2.0 Authorization Code + PKCE flow with signed state cookie.
 */
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  GOOGLE_OAUTH_COOKIE,
  resolveRequestOrigin,
  sanitizeRedirectPath,
  signOAuthStateToken,
} from "@/lib/auth";
import { logStructuredEvent } from "@/lib/logger";
import { captureServerException } from "@/lib/posthog-server";

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req);
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

    if (!clientId || !clientSecret) {
      return NextResponse.redirect(
        new URL("/login?oauth_error=google_not_configured", origin)
      );
    }

    const state = crypto.randomBytes(24).toString("hex");
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    const safeRedirect = sanitizeRedirectPath(req.nextUrl.searchParams.get("redirect"));
    const rawRef = req.nextUrl.searchParams.get("ref")?.trim().slice(0, 32) || undefined;
    const stateToken = await signOAuthStateToken({
      state,
      codeVerifier,
      redirect: safeRedirect,
      ...(rawRef ? { ref: rawRef } : {}),
    });

    const redirectUri = `${origin}/api/auth/google/callback`;
    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid email profile");
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("code_challenge", codeChallenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("prompt", "select_account");

    const res = NextResponse.redirect(authUrl);
    res.cookies.set(GOOGLE_OAUTH_COOKIE, stateToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return res;
  } catch (err) {
    logStructuredEvent("error", "GOOGLE_OAUTH_INIT_ERROR", {
      error: err instanceof Error ? err.message : String(err),
    });
    void captureServerException(err, { code: "GOOGLE_OAUTH_INIT_ERROR" });
    return NextResponse.redirect(
      new URL("/login?oauth_error=oauth_init_failed", origin)
    );
  }
}
