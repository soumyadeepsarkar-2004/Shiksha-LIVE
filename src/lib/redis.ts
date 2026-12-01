/**
 * @module src/lib/redis.ts
 * @description Shared Upstash Redis / Vercel KV REST client helper for distributed rate limiting
 * and short-TTL auth revocation caching across serverless isolates.
 */

export interface RedisConfig {
  url: string;
  token: string;
}

export function getRedisConfig(): RedisConfig | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    "";

  if (!url.trim() || !token.trim()) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isRedisConfigured(): boolean {
  return getRedisConfig() !== null;
}

export async function redisPipeline(commands: Array<Array<string | number>>) {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as Array<{ result?: unknown }>;
  } catch {
    return null;
  }
}

export async function redisGetJson<T>(key: string): Promise<T | null> {
  const results = await redisPipeline([["GET", key]]);
  const raw = results?.[0]?.result;
  if (typeof raw !== "string" || !raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function redisSetJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  await redisPipeline([["SET", key, JSON.stringify(value), "EX", Math.max(1, ttlSeconds)]]);
}

export async function redisDelete(key: string): Promise<void> {
  await redisPipeline([["DEL", key]]);
}
