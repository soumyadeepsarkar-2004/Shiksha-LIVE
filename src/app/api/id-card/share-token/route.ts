/**
 * @module src/app/api/id-card/share-token/route.ts
 * @description Mints signed tamper-proof public verification links (/pass/[token]) and personalized
 * ID Card meta-images exclusively for authenticated, registered SikshaLive users.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser, resolveRequestOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import {
  buildVerifiedIdCardOgPath,
  computeScholarSerial,
  resolveScholarTier,
  signIdCardPassToken,
} from "@/lib/id-card-pass";

const SharePassSchema = z.object({
  fullName: z.string().trim().min(1).max(40),
  roleTitle: z.string().trim().min(1).max(32),
  cohortTag: z.string().trim().min(1).max(24),
  cityLabel: z.string().trim().min(1).max(36).default("India • Live Cohort"),
  theme: z.enum(["forest", "mint", "sand"]).default("forest"),
  layout: z.enum(["portrait", "landscape"]).default("portrait"),
});

export async function POST(req: Request) {
  try {
    const session = await requireUser();
    const raw = await req.json();
    const parsed = SharePassSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.errors[0]?.message || "Invalid ID card configuration",
          },
        },
        { status: 400 }
      );
    }

    const userRecord = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        role: true,
        _count: {
          select: {
            enrollments: true,
            certificates: true,
          },
        },
      },
    });

    if (!userRecord) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Account not found" } },
        { status: 401 }
      );
    }

    const serialCode = computeScholarSerial(userRecord.id);
    const tierInfo = resolveScholarTier({
      role: userRecord.role,
      enrollmentCount: userRecord._count.enrollments,
      certificateCount: userRecord._count.certificates,
    });

    const token = await signIdCardPassToken({
      uid: userRecord.id,
      fullName: parsed.data.fullName,
      roleTitle: parsed.data.roleTitle,
      cohortTag: parsed.data.cohortTag.toUpperCase(),
      cityLabel: parsed.data.cityLabel,
      theme: parsed.data.theme,
      layout: parsed.data.layout,
      serialCode,
      tier: tierInfo.tier,
      tierLabel: tierInfo.tierLabel,
      certCount: userRecord._count.certificates,
      enrollmentCount: userRecord._count.enrollments,
    });

    const passPath = `/pass/${token}`;
    const origin = resolveRequestOrigin({
      headers: req.headers,
      nextUrl: { origin: process.env.NEXT_PUBLIC_APP_URL || "https://siksha-live.vercel.app" },
    });

    const fullPassUrl = `${origin}${passPath}`;
    const ogImagePath = buildVerifiedIdCardOgPath({
      name: parsed.data.fullName,
      role: parsed.data.roleTitle,
      cohort: parsed.data.cohortTag.toUpperCase(),
      city: parsed.data.cityLabel,
      serial: serialCode,
      theme: parsed.data.theme,
      tierLabel: tierInfo.tierLabel,
      verified: true,
      passPath: `siksha-live.vercel.app/pass/${serialCode.toLowerCase()}`,
    });

    return NextResponse.json({
      success: true,
      data: {
        token,
        passPath,
        passUrl: fullPassUrl,
        ogImagePath,
        ogImageUrl: `${origin}${ogImagePath}`,
        serialCode,
        tier: tierInfo.tier,
        tierLabel: tierInfo.tierLabel,
      },
    });
  } catch (error) {
    return handleApiError(error, "ID_PASS_SIGN_ERROR", "Unable to generate verified ID pass link");
  }
}
