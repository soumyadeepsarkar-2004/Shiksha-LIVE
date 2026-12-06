/**
 * @module src/lib/altcha.ts
 * @description Self-hosted MIT open-source ALTCHA proof-of-work verification with Upstash Redis replay guard.
 */
import { createHmac } from "crypto";
import { NextResponse } from "next/server";
import { CappedMap, create } from "altcha-lib/frameworks/nextjs";
import { deriveKey } from "altcha-lib/algorithms/sha";
import type { Store } from "altcha-lib/frameworks/types";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";
import { isRedisConfigured, redisPipeline } from "@/lib/redis";

const memoryReplayStore = new CappedMap<string, boolean>({ maxSize: 10_000 });

function getAltchaSecret(): string | null {
  const master =
    process.env.ALTCHA_HMAC_KEY?.trim() ||
    process.env.JWT_SECRET?.trim() ||
    "";
  if (!master) return null;
  return createHmac("sha256", master).update("sikshalive:altcha:v2").digest("hex");
}

export function isAltchaConfigured(): boolean {
  return Boolean(getAltchaSecret());
}

/**
 * Replay-prevention store backed atomically by Upstash Redis SET NX EX across
 * serverless instances, falling back cleanly to a bounded in-memory map in local dev.
 */
const replayStore: Store = {
  get: async (key: string) => {
    if (isRedisConfigured()) {
      const res = await redisPipeline([["GET", `altcha:used:${key}`]]);
      return res?.[0]?.result ? true : undefined;
    }
    return memoryReplayStore.get(key);
  },
  set: async (key: string, value: boolean) => {
    if (isRedisConfigured()) {
      await redisPipeline([["SET", `altcha:used:${key}`, value ? "1" : "0", "EX", 360]]);
      return;
    }
    memoryReplayStore.set(key, value);
  },
  setIfAbsent: async (key: string, value: boolean) => {
    if (isRedisConfigured()) {
      const res = await redisPipeline([["SET", `altcha:used:${key}`, "1", "EX", 360, "NX"]]);
      if (res && res[0]) {
        return res[0].result === "OK";
      }
    }
    if (memoryReplayStore.has(key)) return false;
    memoryReplayStore.set(key, value);
    return true;
  },
};

function getAltchaInstance() {
  const hmacSignatureSecret = getAltchaSecret();
  if (!hmacSignatureSecret) return null;

  return create({
    deriveKey,
    hmacSignatureSecret,
    store: replayStore,
    createChallengeParameters: () => ({
      algorithm: "SHA-256",
      cost: 5000,
      expiresAt: new Date(Date.now() + 300_000),
    }),
  });
}

export async function createAltchaChallengeResponse(req: Request): Promise<NextResponse> {
  const clientIp = getClientIp(req);
  const rl = await checkRateLimitAsync(`altcha:challenge:${clientIp}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: `Too many security challenges requested. Please wait ${rl.retryAfterSeconds}s.`,
        },
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const instance = getAltchaInstance();
  if (!instance) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CAPTCHA_UNCONFIGURED",
          message: "ALTCHA signing secret is not configured.",
        },
      },
      { status: 503 }
    );
  }

  const res = await instance.challengeHandler(req);
  const data = await res.json();
  return NextResponse.json(data, {
    status: res.status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function verifyAltchaToken(token: unknown): Promise<{
  ok: boolean;
  skipped?: boolean;
  code?: "CAPTCHA_REQUIRED" | "CAPTCHA_FAILED" | "CAPTCHA_REPLAYED";
  message?: string;
}> {
  const instance = getAltchaInstance();
  if (!instance) {
    return { ok: true, skipped: true };
  }

  const payload = typeof token === "string" ? token.trim() : "";
  if (payload.length < 16 || payload.length > 8192) {
    return {
      ok: false,
      code: "CAPTCHA_REQUIRED",
      message: "Please wait a moment for the automatic security check to finish.",
    };
  }

  const hmacSignatureSecret = getAltchaSecret()!;
  const result = await instance.verify(payload, deriveKey, hmacSignatureSecret, undefined, replayStore);
  if (result.error || !result.verification?.verified) {
    const isReplayed = result.error?.toLowerCase().includes("already used");
    return {
      ok: false,
      code: isReplayed ? "CAPTCHA_REPLAYED" : "CAPTCHA_FAILED",
      message: isReplayed
        ? "Security token was already used. Please try again."
        : "Security verification expired or failed. Please retry.",
    };
  }

  return { ok: true };
}

export async function enforceAltchaRequest(
  body: Record<string, unknown> | null | undefined
): Promise<NextResponse | null> {
  const token = body?.captchaToken ?? body?.altcha ?? body?.turnstileToken;
  const result = await verifyAltchaToken(token);
  if (result.ok) return null;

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
