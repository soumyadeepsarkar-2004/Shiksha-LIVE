/**
 * @module src/lib/auth-tokens.ts
 * @description Single-use SHA-256 hashed auth tokens and Zoho Mail dispatchers for
 * password recovery (30-min TTL) and email verification (24-hour TTL).
 */
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { sendTransactionalEmail } from "@/lib/email";

export const AUTH_TOKEN_TYPES = {
  PASSWORD_RESET: "PASSWORD_RESET",
  EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
} as const;

export type AuthTokenType = (typeof AUTH_TOKEN_TYPES)[keyof typeof AUTH_TOKEN_TYPES];

const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export function hashAuthToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function resolveAppOriginFromRequest(req: Request): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    const cleanHost = host.split(",")[0].trim();
    const proto =
      req.headers.get("x-forwarded-proto")?.split(",")[0].trim() ||
      (cleanHost.startsWith("localhost") || cleanHost.startsWith("127.0.0.1") ? "http" : "https");
    return `${proto}://${cleanHost}`;
  }
  return (process.env.NEXT_PUBLIC_APP_URL || "https://siksha-live.vercel.app").replace(/\/$/, "");
}

/**
 * Issue a single-use token, invalidating any previous unconsumed tokens of the same type for that user.
 */
export async function issueAuthToken(
  userId: string,
  type: AuthTokenType,
  ttlMs: number
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashAuthToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMs);

  await prisma.$transaction([
    prisma.authToken.deleteMany({
      where: {
        userId,
        type,
      },
    }),
    prisma.authToken.create({
      data: {
        userId,
        type,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  return rawToken;
}

export async function findValidAuthToken(rawToken: string, type: AuthTokenType) {
  const tokenHash = hashAuthToken(rawToken.trim());
  const record = await prisma.authToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          emailVerified: true,
          tokenVersion: true,
        },
      },
    },
  });

  if (!record || record.type !== type || record.usedAt !== null) {
    return null;
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    return null;
  }

  return record;
}

export async function dispatchVerificationEmail(params: {
  userId: string;
  email: string;
  fullName: string;
  origin: string;
}) {
  const rawToken = await issueAuthToken(
    params.userId,
    AUTH_TOKEN_TYPES.EMAIL_VERIFICATION,
    EMAIL_VERIFICATION_TTL_MS
  );
  const verifyUrl = `${params.origin}/verify-email?token=${encodeURIComponent(rawToken)}`;

  return await sendTransactionalEmail({
    to: params.email,
    recipientName: params.fullName,
    subject: "Verify your SikshaLive email address",
    title: "Confirm Your Student Email",
    message:
      "Welcome to SikshaLive! Please verify your email address within the next 24 hours so you never miss cohort alerts, live classroom links, or certificate notifications.\n\nIf you did not create this account, you can safely ignore this message.",
    linkPathOrUrl: verifyUrl,
    ctaLabel: "Verify Email Address",
    channel: "official",
  });
}

export async function dispatchPasswordResetEmail(params: {
  userId: string;
  email: string;
  fullName: string;
  origin: string;
}) {
  const rawToken = await issueAuthToken(
    params.userId,
    AUTH_TOKEN_TYPES.PASSWORD_RESET,
    PASSWORD_RESET_TTL_MS
  );
  const resetUrl = `${params.origin}/reset-password?token=${encodeURIComponent(rawToken)}`;

  return await sendTransactionalEmail({
    to: params.email,
    recipientName: params.fullName,
    subject: "Reset your SikshaLive password",
    title: "Password Recovery Request",
    message:
      "We received a request to reset the password for your SikshaLive account. Use the secure button below within 30 minutes to choose a new password.\n\nFor your security, resetting your password signs out all existing sessions. If you didn't request this change, you can ignore this email.",
    linkPathOrUrl: resetUrl,
    ctaLabel: "Reset Password",
    channel: "official",
  });
}
