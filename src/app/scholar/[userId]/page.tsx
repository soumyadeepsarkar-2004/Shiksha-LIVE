/**
 * @module src/app/scholar/[userId]/page.tsx
 * @description Public shareable SikshaLive Scholar Profile showcasing earned badges, completed cohorts, and verified credentials without exposing email PII.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { computeScholarBadges } from "@/lib/badges";
import SikshaLogo from "@/components/brand/SikshaLogo";
import CopyProfileLinkButton from "@/components/student/CopyProfileLinkButton";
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

const TIER_STYLES = {
  gold: "bg-amber-500/15 border-amber-400/35 text-amber-200",
  emerald: "bg-emerald-500/15 border-emerald-400/35 text-emerald-200",
  sky: "bg-sky-500/15 border-sky-400/35 text-sky-200",
  indigo: "bg-indigo-500/15 border-indigo-400/35 text-indigo-200",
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
      <div className="min-h-screen text-white flex flex-col justify-center items-center p-6">
        <div className="max-w-md w-full glass-panel rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center mx-auto text-slate-300">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-white">Private Scholar Profile</h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            This scholar has set their public showcase profile to private. Individual certificates can still be verified directly via their unique certificate code.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 text-xs font-bold text-white"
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
    <div className="min-h-screen text-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SikshaLogo variant="dark" size="md" subtitle="Verified Scholar Showcase" href="/" />
          <CopyProfileLinkButton path={`/scholar/${scholar.id}`} />
        </div>

        {/* Hero Identity Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#0056D2] to-sky-500 text-white flex items-center justify-center font-black text-2xl ring-4 ring-sky-400/20 shadow-lg shrink-0">
              {initials}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-headline font-black text-white">
                  {scholar.fullName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Scholar</span>
                </span>
              </div>

              {scholar.headline && (
                <p className="text-xs sm:text-sm font-semibold text-sky-300">
                  {scholar.headline}
                </p>
              )}

              {scholar.bio && (
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  {scholar.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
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
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{scholar.certificates.length} Verified Certificates</span>
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{badges.length} Earned Badges</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Badges Showcase */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-headline font-bold text-white">
              Verified Achievement Badges ({badges.length})
            </h2>
          </div>

          {badges.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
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
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{badge.title}</span>
                    </span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed">{badge.subtitle}</p>
                  {badge.certificateCode && (
                    <Link
                      href={`/verify/${badge.certificateCode}`}
                      className="inline-flex items-center gap-1 text-[10px] font-mono font-bold underline underline-offset-2 pt-1"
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
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-headline font-bold text-white">
                Cryptographic Credentials ({scholar.certificates.length})
              </h2>
            </div>

            {scholar.certificates.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No official certificates issued yet.</p>
            ) : (
              <div className="space-y-3">
                {scholar.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="font-mono text-emerald-300">{cert.certificateCode}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200">
                        {cert.scorePct}% Exam Score
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-white">{cert.course.title}</h3>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{cert.course.batchTag}</span>
                      <Link
                        href={`/verify/${cert.certificateCode}`}
                        className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 font-bold"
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
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-400" />
              <h2 className="text-sm font-headline font-bold text-white">
                Enrolled &amp; Completed Cohorts ({scholar.enrollments.length})
              </h2>
            </div>

            {scholar.enrollments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No cohorts enrolled yet.</p>
            ) : (
              <div className="space-y-3">
                {scholar.enrollments.map((enr) => (
                  <div
                    key={enr.id}
                    className="p-4 rounded-2xl border border-white/10 bg-[#050B1E]/60 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                        {enr.course.batchTag}
                      </span>
                      <h3 className="text-xs font-bold text-white">{enr.course.title}</h3>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        enr.progressPct >= 100
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                          : "bg-sky-500/15 text-sky-300 border border-sky-400/25"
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
