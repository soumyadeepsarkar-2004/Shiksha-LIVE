/**
 * @module src/lib/coupons.ts
 * @description Promo / discount coupon validation, INR paise math, and concurrency-safe
 * redemption helpers shared across checkout, webhooks, and admin studio.
 */
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type CouponDiscountType = "PERCENT" | "FIXED_PAISE";

export interface ValidatedCouponResult {
  couponId: string;
  code: string;
  description: string | null;
  discountType: CouponDiscountType;
  discountValue: number;
  basePricePaise: number;
  discountPaise: number;
  finalPaise: number;
}

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function formatInrFromPaise(paise: number): string {
  return `₹${(Math.max(0, paise) / 100).toLocaleString("en-IN", {
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function computeCouponPricing(
  basePricePaise: number,
  discountType: string,
  discountValue: number
): { discountPaise: number; finalPaise: number } {
  const safeBase = Math.max(0, Math.round(basePricePaise));
  let discountPaise = 0;

  if (discountType === "PERCENT") {
    const pct = Math.min(100, Math.max(0, discountValue));
    discountPaise = Math.round((safeBase * pct) / 100);
  } else {
    discountPaise = Math.min(safeBase, Math.max(0, Math.round(discountValue)));
  }

  return {
    discountPaise,
    finalPaise: Math.max(0, safeBase - discountPaise),
  };
}

export async function validateCouponForCourse(params: {
  rawCode: string;
  courseId: string;
  basePricePaise: number;
}): Promise<
  | { valid: true; data: ValidatedCouponResult }
  | { valid: false; errorCode: string; message: string }
> {
  const code = normalizeCouponCode(params.rawCode);
  if (!code || code.length < 3 || code.length > 32) {
    return { valid: false, errorCode: "INVALID_COUPON", message: "Enter a valid promo code" };
  }

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return {
      valid: false,
      errorCode: "COUPON_NOT_FOUND",
      message: "Promo code is invalid or no longer active",
    };
  }

  if (coupon.expiresAt && coupon.expiresAt.getTime() <= Date.now()) {
    return {
      valid: false,
      errorCode: "COUPON_EXPIRED",
      message: "This promo code has expired",
    };
  }

  if (coupon.courseId && coupon.courseId !== params.courseId) {
    return {
      valid: false,
      errorCode: "COUPON_WRONG_COURSE",
      message: "This promo code applies to a different cohort",
    };
  }

  if (coupon.maxRedemptions !== null && coupon.redeemedCount >= coupon.maxRedemptions) {
    return {
      valid: false,
      errorCode: "COUPON_EXHAUSTED",
      message: "This promo code has reached its redemption limit",
    };
  }

  const { discountPaise, finalPaise } = computeCouponPricing(
    params.basePricePaise,
    coupon.discountType,
    coupon.discountValue
  );

  return {
    valid: true,
    data: {
      couponId: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType as CouponDiscountType,
      discountValue: coupon.discountValue,
      basePricePaise: params.basePricePaise,
      discountPaise,
      finalPaise,
    },
  };
}

/**
 * Atomically increment coupon redemption count inside an active transaction, enforcing maxRedemptions.
 */
export async function claimCouponRedemptionInTx(
  tx: Prisma.TransactionClient,
  couponId: string
): Promise<boolean> {
  const coupon = await tx.coupon.findUnique({
    where: { id: couponId },
    select: { id: true, maxRedemptions: true },
  });
  if (!coupon) return false;

  if (coupon.maxRedemptions === null) {
    await tx.coupon.update({
      where: { id: coupon.id },
      data: { redeemedCount: { increment: 1 } },
    });
    return true;
  }

  const res = await tx.coupon.updateMany({
    where: {
      id: coupon.id,
      redeemedCount: { lt: coupon.maxRedemptions },
    },
    data: { redeemedCount: { increment: 1 } },
  });
  return res.count === 1;
}
