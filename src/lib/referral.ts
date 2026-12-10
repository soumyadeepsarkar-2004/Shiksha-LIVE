/**
 * @module src/lib/referral.ts
 * @description Campus Ambassador & Student Refer-and-Earn utilities (zero-bloat referral codes,
 * safe attribution on email/Google signup, and instant +50 XP leaderboard notification rewards).
 */
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { createNotification } from "@/services/notification.service";
import { logStructuredEvent } from "@/lib/logger";

function buildCandidateReferralCode(fullName: string): string {
  const stem = fullName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 5) || "SCHOLAR";
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SL-${stem}-${suffix}`;
}

export function normalizeReferralCode(raw?: string | null): string | null {
  const cleaned = (raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (!cleaned || cleaned.length < 4 || cleaned.length > 32) {
    return null;
  }
  return cleaned;
}

/**
 * Lazily mint and persist a unique shareable referral code for a user if absent.
 */
export async function ensureUserReferralCode(
  userId: string,
  fullName: string
): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { referralCode: true },
  });
  if (existing?.referralCode) {
    return existing.referralCode;
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const candidate = buildCandidateReferralCode(fullName);
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { referralCode: candidate },
        select: { referralCode: true },
      });
      if (updated.referralCode) return updated.referralCode;
    } catch {
      // Retry on rare collision
    }
  }

  const fallback = `SL-${userId.slice(-6).toUpperCase()}`;
  await prisma.user.update({
    where: { id: userId },
    data: { referralCode: fallback },
  });
  return fallback;
}

/**
 * Resolve a referrer's userId by normalized invite code.
 */
export async function resolveReferrerByCode(rawCode?: string | null): Promise<{
  id: string;
  fullName: string;
  referralCode: string;
} | null> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return null;

  const user = await prisma.user.findUnique({
    where: { referralCode: code },
    select: { id: true, fullName: true, referralCode: true },
  });
  if (!user || !user.referralCode) return null;
  return { id: user.id, fullName: user.fullName, referralCode: user.referralCode };
}

/**
 * Notify referrer when a classmate joins using their campus link (+50 XP on leaderboard).
 */
export async function notifyReferrerOfSignup(
  referrerId: string,
  newStudentName: string
): Promise<void> {
  try {
    await createNotification(referrerId, {
      title: `Classmate Joined via Your Invite (+50 XP)!`,
      message: `${newStudentName} signed up with your Campus Ambassador link. Keep sharing to unlock weekly 100% Scholarship Coupons.`,
      type: "achievement",
      linkUrl: "/dashboard#referral",
    });
  } catch (err) {
    logStructuredEvent("warn", "REFERRAL_NOTIFY_FAILED", {
      referrerId,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
