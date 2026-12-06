/**
 * @module src/app/api/id-card/share-token/route.ts
 * @description Mints signed tamper-proof public verification links (/pass/[token]) and personalized
 * ID Card meta-images exclusively for authenticated, registered SikshaLive users.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser, resolveRequestOrigin } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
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
  cohortTag: z.string().trim().min(1).max(24).optional(),
  courseId: z.string().trim().min(1).max(64).optional().nullable(),
  cityLabel: z.string().trim().min(1).max(36).default("India • Live Cohort"),
  theme: z.enum(["forest", "mint", "sand"]).default("forest"),
  layout: z.enum(["portrait", "landscape"]).default("portrait"),
});

export async function POST(req: Request) {
  try {
    const session = await requireUser();
    const rl = await checkRateLimitAsync(`idpass:${session.sub}`, 30, 900_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many pass requests. Try again in ${rl.retryAfterSeconds} seconds.`,
          },
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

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

    let verifiedCohortTag =
      userRecord.role === "ADMIN"
        ? (parsed.data.cohortTag || "FACULTY 2026").toUpperCase()
        : "SIKSHA MEMBER";
    let verifiedCourseId: string | undefined;
    let verifiedCourseTitle: string | undefined;
    let cohortCertified = false;

    if (parsed.data.courseId) {
      const targetCourse = await prisma.course.findUnique({
        where: { id: parsed.data.courseId },
        select: { id: true, title: true, batchTag: true, isPublished: true },
      });

      if (!targetCourse) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Selected cohort not found" } },
          { status: 404 }
        );
      }

      if (userRecord.role !== "ADMIN") {
        const enrollment = await prisma.enrollment.findUnique({
          where: {
            userId_courseId: { userId: userRecord.id, courseId: targetCourse.id },
          },
          select: { id: true },
        });
        if (!enrollment) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "FORBIDDEN",
                message: "Enroll in this cohort to claim a verified cohort-specialized ID pass.",
              },
            },
            { status: 403 }
          );
        }
      }

      const cert = await prisma.certificate.findFirst({
        where: { userId: userRecord.id, courseId: targetCourse.id },
        select: { id: true },
      });

      verifiedCourseId = targetCourse.id;
      verifiedCourseTitle = targetCourse.title;
      verifiedCohortTag = targetCourse.batchTag.toUpperCase();
      cohortCertified = Boolean(cert);
    }

    const serialCode = computeScholarSerial(userRecord.id);
    const tierInfo = resolveScholarTier({
      role: userRecord.role,
      enrollmentCount: userRecord._count.enrollments,
      certificateCount: userRecord._count.certificates,
      selectedBatchTag: verifiedCourseId ? verifiedCohortTag : null,
      cohortCertified,
    });

    const token = await signIdCardPassToken({
      uid: userRecord.id,
      fullName: parsed.data.fullName,
      roleTitle: parsed.data.roleTitle,
      cohortTag: verifiedCohortTag,
      ...(verifiedCourseId ? { courseId: verifiedCourseId, courseTitle: verifiedCourseTitle } : {}),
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
      nextUrl: { origin: process.env.NEXT_PUBLIC_APP_URL || "https://sikshalive.online" },
    });

    const fullPassUrl = `${origin}${passPath}`;
    const ogImagePath = buildVerifiedIdCardOgPath({
      name: parsed.data.fullName,
      role: parsed.data.roleTitle,
      cohort: verifiedCohortTag,
      city: parsed.data.cityLabel,
      serial: serialCode,
      theme: parsed.data.theme,
      tierLabel: tierInfo.tierLabel,
      verified: true,
      passPath: `sikshalive.online/pass/${serialCode.toLowerCase()}`,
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
        cohortTag: verifiedCohortTag,
        courseTitle: verifiedCourseTitle || null,
        tier: tierInfo.tier,
        tierLabel: tierInfo.tierLabel,
      },
    });
  } catch (error) {
    return handleApiError(error, "ID_PASS_SIGN_ERROR", "Unable to generate verified ID pass link");
  }
}
