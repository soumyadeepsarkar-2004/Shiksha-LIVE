/**
 * @module src/lib/auth.ts
 * @description Stateless JWT authentication utility with Redis + short-TTL revocation caching
 * to offload repeated Postgres session lookups from the request hot path.
 */
import * as React from "react";
import { SignJWT, jwtVerify } from "jose";

const memoizeRequest =
  typeof React.cache === "function"
    ? React.cache
    : <T extends (...args: any[]) => any>(fn: T): T => fn;
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { isRedisConfigured, redisDelete, redisGetJson, redisSetJson } from "@/lib/redis";

const TOKEN_NAME = "siksha_session";
const SESSION_CACHE_TTL_MS = 60_000;
const SESSION_CACHE_TTL_SEC = 60;
const MAX_LOCAL_CACHE = 2000;

interface CachedUserAuth {
  id: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  fullName: string;
  tokenVersion: number;
  expiresAt: number;
}

const localSessionCache = new Map<string, CachedUserAuth>();

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error(
      "FATAL: JWT_SECRET environment variable must be set and at least 16 characters long."
    );
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string; // User ID
  email: string;
  role: "STUDENT" | "ADMIN";
  fullName: string;
  tokenVersion?: number;
}

/**
 * Invalidate local + distributed session revocation caches for a user (e.g. password change).
 */
export async function invalidateUserSessionCache(userId: string): Promise<void> {
  localSessionCache.delete(userId);
  if (isRedisConfigured()) {
    await redisDelete(`auth:session:${userId}`);
  }
}

async function resolveCachedUser(userId: string): Promise<Omit<CachedUserAuth, "expiresAt"> | null> {
  const now = Date.now();
  const localHit = localSessionCache.get(userId);
  if (localHit && localHit.expiresAt > now) {
    return localHit;
  }

  if (isRedisConfigured()) {
    const redisHit = await redisGetJson<Omit<CachedUserAuth, "expiresAt">>(
      `auth:session:${userId}`
    );
    if (redisHit) {
      if (localSessionCache.size >= MAX_LOCAL_CACHE) {
        const oldestKey = localSessionCache.keys().next().value;
        if (oldestKey) localSessionCache.delete(oldestKey);
      }
      localSessionCache.set(userId, { ...redisHit, expiresAt: now + SESSION_CACHE_TTL_MS });
      return redisHit;
    }
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      fullName: true,
      tokenVersion: true,
    },
  });

  if (!user) return null;

  const normalized: Omit<CachedUserAuth, "expiresAt"> = {
    id: user.id,
    email: user.email,
    role: user.role as "STUDENT" | "ADMIN",
    fullName: user.fullName,
    tokenVersion: user.tokenVersion,
  };

  if (localSessionCache.size >= MAX_LOCAL_CACHE) {
    const oldestKey = localSessionCache.keys().next().value;
    if (oldestKey) localSessionCache.delete(oldestKey);
  }
  localSessionCache.set(userId, { ...normalized, expiresAt: now + SESSION_CACHE_TTL_MS });

  if (isRedisConfigured()) {
    await redisSetJson(`auth:session:${userId}`, normalized, SESSION_CACHE_TTL_SEC);
  }

  return normalized;
}

/**
 * Mint a signed JWT token valid for 7 days
 */
export async function signToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretBytes());
}

/**
 * Verify and decode an incoming JWT token cryptographically
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Extract active session from request cookies and verify live account status & tokenVersion.
 * Uses short-TTL + Redis revocation cache to minimize redundant DB round-trips.
 */
export const getCurrentSession = memoizeRequest(async (): Promise<SessionPayload | null> => {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_NAME)?.value;
  if (!token) return null;

  const decoded = await verifyToken(token);
  if (!decoded?.sub) return null;

  const user = await resolveCachedUser(decoded.sub);
  if (!user) return null;

  if (
    decoded.tokenVersion !== undefined &&
    user.tokenVersion !== decoded.tokenVersion
  ) {
    return null;
  }

  return {
    sub: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
    tokenVersion: user.tokenVersion,
  };
});

/**
 * Guard that enforces an authenticated user session
 */
export async function requireUser(): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

/**
 * Guard that enforces an ADMIN session
 */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireUser();
  if (session.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export interface OAuthStatePayload {
  state: string;
  codeVerifier: string;
  redirect: string;
  ref?: string;
}

/**
 * Sign short-lived (10 min) OAuth PKCE/CSRF state cookie token using HS256 JWT_SECRET.
 */
export async function signOAuthStateToken(payload: OAuthStatePayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getJwtSecretBytes());
}

/**
 * Verify OAuth PKCE/CSRF state token from cookie.
 */
export async function verifyOAuthStateToken(token: string): Promise<OAuthStatePayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (
      typeof payload.state === "string" &&
      typeof payload.codeVerifier === "string" &&
      typeof payload.redirect === "string"
    ) {
      return {
        state: payload.state,
        codeVerifier: payload.codeVerifier,
        redirect: payload.redirect,
        ...(typeof payload.ref === "string" && payload.ref ? { ref: payload.ref } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export const AUTH_COOKIE_NAME = TOKEN_NAME;
export const GOOGLE_OAUTH_COOKIE = "siksha_google_oauth";

export function resolveRequestOrigin(req: { headers: Headers; nextUrl: { origin: string } }): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    const proto =
      req.headers.get("x-forwarded-proto") ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
    return `${proto}://${host}`;
  }
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || req.nextUrl.origin;
}

export function sanitizeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "";
  }
  return raw;
}
