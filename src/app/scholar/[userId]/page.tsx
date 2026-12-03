/**
 * @module src/app/scholar/[userId]/page.tsx
 * @description Public shareable SikshaLive Scholar Profile showcasing earned badges, completed cohorts, and verified credentials without exposing email PII.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { computeScholarBadges } from "@/lib/badges";
import SikshaLogo from "@/components/brand/SikshaLogo";
import CopyProfileLinkButton from "@/components/student/CopyProfileLinkButton";
import { buildOgImagePath } from "@/lib/og-url";
import {
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  Lock,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { userId: string };
}): Promise<Metadata> {
  const scholar = await prisma.user.findUnique({
    where: { id: params.userId },
    select: {
      fullName: true,
      headline: true,
      isPublicProfile: true,
      _count: { select: { certificates: true, enrollments: true } },
    },
  });

  if (!scholar || !scholar.isPublicProfile) {
    return {
      title: "Scholar Profile | SikshaLive",
      description: "Explore verified learner achievements on SikshaLive.",
    };
  }

  const title = `${scholar.fullName} — SikshaLive Scholar Profile`;
  const description =
    scholar.headline ||
    `View ${scholar.fullName}'s verified SikshaLive cohorts, badges, and certificates.`;
  const ogImage = buildOgImagePath({
    kicker: "VERIFIED SCHOLAR SHOWCASE",
    headline: scholar.fullName,
    subtitle: scholar.headline || "Active cohort builder & verified SikshaLive credential holder.",
    pills: [
      `${scholar._count.certificates} Verified Certificate${scholar._count.certificates === 1 ? "" : "s"}`,
      `${scholar._count.enrollments} Enrolled Track${scholar._count.enrollments === 1 ? "" : "s"}`,
    ],
    footerLeft: "SikshaLive Public Scholar Directory",
    footerRight: `siksha-live.vercel.app/scholar/${params.userId}`,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

const TIER_STYLES = {
  gold: "bg-[#FFF8E6] border-[#F4DF9F] text-[#7A5400]",
  emerald: "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]",
  sky: "bg-[#F3F2E7] border-[#DCE1D5] text-[#084036]",
  indigo: "bg-[#084036] border-[#084036] text-white",
};

export default async function PublicScholarProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  const scholar = await prisma.user.findUnique({
    where: { id: params.userId },
    select: {
      id: true,
      fullName: true,
      role: true,
      headline: true,
      bio: true,
      isPublicProfile: true,
      createdAt: true,
      enrollments: {
        select: {
          id: true,
          progressPct: true,
          completedAt: true,
          course: {
            select: { id: true, title: true, batchTag: true, slug: true },
          },
        },
      },
      certificates: {
        select: {
          id: true,
          certificateCode: true,
          scorePct: true,
          issuedAt: true,
          course: {
            select: { title: true, batchTag: true },
          },
        },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!scholar) {
    notFound();
  }

  if (!scholar.isPublicProfile) {
    return (
      <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col justify-center items-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6E8E0] shadow-sm rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] flex items-center justify-center mx-auto text-[#084036]">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-headline font-medium text-[#084036]">Private Scholar Profile</h1>
          <p className="text-xs text-[#4B5B56] leading-relaxed">
            This scholar has set their public showcase profile to private. Individual certificates can still be verified directly via their unique certificate code.
          </p>
          <Link
            href="/courses"
            className="btn-forest px-5 py-2.5 text-xs"
          >
            Explore SikshaLive Programs
          </Link>
        </div>
      </div>
    );
  }

  const badges = computeScholarBadges({
    enrollments: scholar.enrollments,
    certificates: scholar.certificates,
  });

  const initials = scholar.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SikshaLogo variant="light" size="md" subtitle="Verified Scholar Showcase" href="/" />
          <CopyProfileLinkButton path={`/scholar/${scholar.id}`} />
        </div>

        {/* Hero Identity Card */}
        <div className="bg-[#084036] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-[0_18px_40px_-15px_rgba(8,64,54,0.35)]">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center font-headline font-semibold text-2xl shrink-0">
              {initials}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-headline font-medium text-white">
                  {scholar.fullName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#8EF3B8]/20 text-[#8EF3B8] border border-[#8EF3B8]/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Scholar</span>
                </span>
              </div>

              {scholar.headline && (
                <p className="text-xs sm:text-sm font-medium text-[#8EF3B8]">
                  {scholar.headline}
                </p>
              )}

              {scholar.bio && (
                <p className="text-xs text-[#C9E5DC] max-w-2xl leading-relaxed">
                  {scholar.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#C9E5DC] pt-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    Member since{" "}
                    {new Date(scholar.createdAt).toLocaleDateString([], {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#8EF3B8]" />
                  <span>{scholar.certificates.length} Verified Certificates</span>
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#8EF3B8]" />
                  <span>{badges.length} Earned Badges</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Badges Showcase */}
        <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#084036]" />
            <h2 className="text-base font-headline font-medium text-[#084036]">
              Verified Achievement Badges ({badges.length})
            </h2>
          </div>

          {badges.length === 0 ? (
            <p className="text-xs text-[#4B5B56] py-4">
              Badges unlock automatically as cohorts, milestones, and certification exams are completed.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${TIER_STYLES[badge.tier]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{badge.title}</span>
                    </span>
                  </div>
                  <p className="text-[11px] opacity-85 leading-relaxed">{badge.subtitle}</p>
                  {badge.certificateCode && (
                    <Link
                      href={`/verify/${badge.certificateCode}`}
                      className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold underline underline-offset-2 pt-1"
                    >
                      <span>Verify {badge.certificateCode}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Verified Digital Certificates */}
          <div className="bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#084036]" />
              <h2 className="text-sm font-headline font-semibold text-[#084036]">
                Cryptographic Credentials ({scholar.certificates.length})
              </h2>
            </div>

            {scholar.certificates.length === 0 ? (
              <p className="text-xs text-[#6D7D77] py-4">No official certificates issued yet.</p>
            ) : (
              <div className="space-y-3">
                {scholar.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-2xl border border-[#A7EBC0] bg-[#E7FCEB]/60 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="font-mono text-[#084036]">{cert.certificateCode}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#084036] text-[#8EF3B8]">
                        {cert.scorePct}% Exam Score
                      </span>
                    </div>
                    <h3 className="text-xs font-semibold text-[#084036]">{cert.course.title}</h3>
                    <div className="flex items-center justify-between text-[11px] text-[#4B5B56]">
                      <span>{cert.course.batchTag}</span>
                      <Link
                        href={`/verify/${cert.certificateCode}`}
                        className="inline-flex items-center gap-1 text-[#084036] hover:underline font-semibold"
                      >
                        <span>Verify Authenticity</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed & Active Programs */}
          <div className="bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#084036]" />
              <h2 className="text-sm font-headline font-semibold text-[#084036]">
                Enrolled &amp; Completed Cohorts ({scholar.enrollments.length})
              </h2>
            </div>

            {scholar.enrollments.length === 0 ? (
              <p className="text-xs text-[#6D7D77] py-4">No cohorts enrolled yet.</p>
            ) : (
              <div className="space-y-3">
                {scholar.enrollments.map((enr) => (
                  <div
                    key={enr.id}
                    className="p-4 rounded-2xl border border-[#E6E8E0] bg-[#FAFBF8] flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
                        {enr.course.batchTag}
                      </span>
                      <h3 className="text-xs font-semibold text-[#084036]">{enr.course.title}</h3>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        enr.progressPct >= 100
                          ? "bg-[#8EF3B8] text-[#084036]"
                          : "bg-[#F3F2E7] text-[#084036] border border-[#E6E8E0]"
                      }`}
                    >
                      {enr.progressPct}% Complete
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
