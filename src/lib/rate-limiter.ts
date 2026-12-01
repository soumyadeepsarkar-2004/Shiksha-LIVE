/**
 * @module src/lib/rate-limiter.ts
 * @description Distributed-ready sliding window rate limiter with Upstash Redis REST support
 * and bounded in-memory fallback. Protects auth, registration, and verification routes.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const MAX_STORE_ENTRIES = 10000;
const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale entries every 5 minutes to prevent memory growth
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    rateLimitStore.forEach((record, key) => {
      record.timestamps = record.timestamps.filter((ts) => now - ts < 3600000);
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key);
      }
    });
  }, 300000);
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Bounded synchronous in-memory sliding-window rate limiter.
 */
export function checkRateLimit(
  key: string,
  limit: number = 5,
  windowMs: number = 60000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (!rateLimitStore.has(key) && rateLimitStore.size >= MAX_STORE_ENTRIES) {
    // Evict oldest entry to prevent unbounded memory growth under header-spoofing floods
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey) rateLimitStore.delete(oldestKey);
  }

  let record = rateLimitStore.get(key);
  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const retryAfterSeconds = Math.ceil((oldest + windowMs - now) / 1000);
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds: Math.max(1, retryAfterSeconds),
    };
  }

  record.timestamps.push(now);
  return {
    allowed: true,
    limit,
    remaining: limit - record.timestamps.length,
    retryAfterSeconds: 0,
  };
}

/**
 * Distributed rate limiter using Upstash Redis REST pipeline when configured,
 * falling back seamlessly to bounded in-memory sliding-window enforcement.
 */
export async function checkRateLimitAsync(
  key: string,
  limit: number = 5,
  windowMs: number = 60000
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    return checkRateLimit(key, limit, windowMs);
  }

  try {
    const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
    const bucketKey = `rl:${key}:${Math.floor(Date.now() / windowMs)}`;
    const res = await fetch(`${redisUrl.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", bucketKey],
        ["EXPIRE", bucketKey, windowSec, "NX"],
        ["TTL", bucketKey],
      ]),
    });

    if (!res.ok) {
      return checkRateLimit(key, limit, windowMs);
    }

    const results = (await res.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 1);
    const ttl = Math.max(1, Number(results?.[2]?.result ?? windowSec));

    if (count > limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: ttl,
      };
    }

    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: 0,
    };
  } catch {
    return checkRateLimit(key, limit, windowMs);
  }
}

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^[0-9a-fA-F:]+$/;

function sanitizeIp(raw: string | null): string | null {
  if (!raw) return null;
  const first = raw.split(",")[0].trim().replace(/^\[|\]$/g, "");
  // Strip optional port suffix on IPv4 (e.g. 1.2.3.4:5678)
  const clean = IPV4_REGEX.test(first.split(":")[0]) ? first.split(":")[0] : first;
  if (clean.length > 45) return null;
  if (IPV4_REGEX.test(clean) || (clean.includes(":") && IPV6_REGEX.test(clean))) {
    return clean;
  }
  return null;
}

/**
 * Extract validated client IP from trusted proxy headers (Cloudflare / Vercel / reverse proxy).
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;
  return (
    sanitizeIp(headers.get("cf-connecting-ip")) ||
    sanitizeIp(headers.get("x-vercel-forwarded-for")) ||
    sanitizeIp(headers.get("x-real-ip")) ||
    sanitizeIp(headers.get("x-forwarded-for")) ||
    "127.0.0.1"
  );
}
