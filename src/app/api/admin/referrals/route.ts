/**
 * @module src/app/api/admin/referrals/route.ts
 * @description Admin Campus Ambassador & Student Referral leaderboard endpoint.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const [totalReferredSignups, ambassadors] = await Promise.all([
      prisma.user.count({
        where: { referredById: { not: null } },
      }),
      prisma.user.findMany({
        where: {
          referrals: { some: {} },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          referralCode: true,
          _count: { select: { referrals: true } },
        },
        orderBy: {
          referrals: { _count: "desc" },
        },
        take: 25,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalReferredSignups,
        ambassadors: ambassadors.map((a) => ({
          id: a.id,
          fullName: a.fullName,
          email: a.email,
          referralCode: a.referralCode,
          referralsCount: a._count.referrals,
          bonusXp: a._count.referrals * 50,
        })),
      },
    });
  } catch (error) {
    return handleApiError(error, "ADMIN_REFERRALS_ERROR", "Unable to load referral analytics");
  }
}
