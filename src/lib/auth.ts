/**
 * @module src/lib/auth.ts
 * @description Stateless JWT-based authentication utility using `jose`.
 * Signs and verifies HTTP-only secure session cookies without external auth vendor lock-in.
 */
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const TOKEN_NAME = "siksha_session";
const JWT_SECRET_BYTES = new TextEncoder().encode(
  process.env.JWT_SECRET || "sikshalive-ultra-secure-jwt-secret-token-key-2026-production-ready"
);

export interface SessionPayload {
  sub: string; // User ID
  email: string;
  role: "STUDENT" | "ADMIN";
  fullName: string;
}

/**
 * Mint a signed JWT token valid for 7 days
 */
export async function signToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET_BYTES);
}

/**
 * Verify and decode an incoming JWT token
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET_BYTES);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Extract active session from request cookies (Server Components / Route Handlers)
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_NAME)?.value;
  if (!token) return null;
  return await verifyToken(token);
}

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

export const AUTH_COOKIE_NAME = TOKEN_NAME;
