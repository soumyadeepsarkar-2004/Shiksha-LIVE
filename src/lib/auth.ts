/**
 * @module src/lib/auth.ts
 * @description Stateless JWT-based authentication utility with database tokenVersion revocation check.
 */
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

const TOKEN_NAME = "siksha_session";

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
 * Automatically rejects revoked tokens (e.g., after password change) and reflects latest fullName/role.
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_NAME)?.value;
  if (!token) return null;

  const decoded = await verifyToken(token);
  if (!decoded?.sub) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      email: true,
      role: true,
      fullName: true,
      tokenVersion: true,
    },
  });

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
    role: user.role as "STUDENT" | "ADMIN",
    fullName: user.fullName,
    tokenVersion: user.tokenVersion,
  };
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
