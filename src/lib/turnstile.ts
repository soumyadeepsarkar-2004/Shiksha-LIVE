/**
 * @module src/lib/turnstile.ts
 * @description Server-side Cloudflare Turnstile verification with Upstash Redis replay protection.
 */
import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/rate-limiter";
import { redisPipeline } from "@/lib/redis";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export interface TurnstileVerificationResult {
  ok: boolean;
  skipped?: boolean;
  code?: "CAPTCHA_REQUIRED" | "CAPTCHA_FAILED" | "CAPTCHA_REPLAYED";
  message?: string;
}

/**
 * Verifies a client-submitted Cloudflare Turnstile token against Cloudflare's
 * siteverify API and atomically marks the token hash in Upstash Redis to prevent
 * same-token replay races across serverless isolates.
 */
export async function verifyTurnstileToken(params: {
  token?: unknown;
  remoteIp?: string;
}): Promise<TurnstileVerificationResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }

  const token = typeof params.token === "string" ? params.token.trim() : "";
  if (token.length < 10 || token.length > 4096) {
    return {
      ok: false,
      code: "CAPTCHA_REQUIRED",
      message: "Please complete the quick security check before submitting.",
    };
  }

  // Prevent concurrent replay of the same Turnstile token when Redis is active
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const lockRes = await redisPipeline([
    ["SET", `turnstile:used:${tokenHash}`, "1", "EX", 300, "NX"],
  ]);
  if (lockRes && lockRes[0]?.result === null) {
    return {
      ok: false,
      code: "CAPTCHA_REPLAYED",
      message: "Security token has already been used. Please refresh and try again.",
    };
  }

  try {
    const form = new URLSearchParams({
      secret,
      response: token,
    });
    if (params.remoteIp && params.remoteIp !== "anonymous" && params.remoteIp !== "unknown") {
      form.set("remoteip", params.remoteIp);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) {
      return {
        ok: false,
        code: "CAPTCHA_FAILED",
        message: "Unable to verify security check right now. Please try again.",
      };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        ok: false,
        code: "CAPTCHA_FAILED",
        message: "Security verification expired or failed. Please try again.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      code: "CAPTCHA_FAILED",
      message: "Security verification timed out. Please try again.",
    };
  }
}

/**
 * Convenience guard for API route handlers: returns null if verification passes
 * (or Turnstile is not configured), or a ready 400/403 JSON NextResponse on failure.
 */
export async function enforceTurnstileRequest(
  req: Request,
  body: Record<string, unknown> | null | undefined
): Promise<NextResponse | null> {
  const result = await verifyTurnstileToken({
    token: body?.turnstileToken,
    remoteIp: getClientIp(req),
  });

  if (result.ok) {
    return null;
  }

  return NextResponse.json(
    {
      success: false,
      error: {
        code: result.code || "CAPTCHA_FAILED",
        message: result.message || "Security verification failed.",
      },
    },
    { status: result.code === "CAPTCHA_REQUIRED" ? 400 : 403 }
  );
}
