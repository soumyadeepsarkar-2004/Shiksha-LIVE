/**
 * @module src/app/(student)/profile/page.tsx
 * @description Student & Faculty Account Profile Management in dark midnight sapphire glass styling.
 */
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ProfileManagerForm from "@/components/student/ProfileManagerForm";
import CopyProfileLinkButton from "@/components/student/CopyProfileLinkButton";
import { computeScholarBadges } from "@/lib/badges";
import {
  Award,
  BookOpen,
  Calendar,
  ChevronRight,
  ExternalLink,
  ArrowRight,
  Trophy,
  Sparkles,
} from "lucide-react";

export default async function ProfilePage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?redirect=/profile");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: {
      enrollments: {
        include: {
          course: {
            select: { id: true, title: true, batchTag: true, slug: true },
          },
        },
      },
      certificates: {
        include: {
          course: {
            select: { title: true, batchTag: true },
          },
        },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const badges = computeScholarBadges({
    enrollments: user.enrollments,
    certificates: user.certificates,
  });

  return (
    <div className="flex-1 w-full text-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <Link href="/dashboard" className="hover:text-sky-300 transition">
            Dashboard
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-white">Account Settings &amp; Profile</span>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white/[0.04] rounded-3xl border border-white/10 backdrop-blur-md p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0056D2] to-sky-500 text-white flex items-center justify-center font-bold text-xl ring-4 ring-sky-400/20 shadow-lg shrink-0">
              {user.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  {user.fullName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-300 border border-sky-400/25">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-300">{user.email}</p>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Joined{" "}
                    {new Date(user.createdAt).toLocaleDateString([], {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                  <span>{user.enrollments.length} Enrolled Cohorts</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{user.certificates.length} Verified Credentials</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <CopyProfileLinkButton path={`/scholar/${user.id}`} />
            <Link
              href={`/scholar/${user.id}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Earned Achievement Badges Showcase */}
        <div className="bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-md p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="text-sm font-bold text-white">
                Your Achievement Badges ({badges.length})
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">
              Visible on <code className="text-sky-300">/scholar/{user.id}</code>
            </span>
          </div>

          {badges.length === 0 ? (
            <p className="text-xs text-slate-400">
              Enroll in a cohort and pass certification exams to unlock verified profile badges.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className="p-3.5 rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-100 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{badge.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">{badge.subtitle}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile Update Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-md p-6 shadow-xl">
              <h2 className="text-sm font-bold text-white mb-1">
                Personal Credentials &amp; Legal Name
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                Update your legal name as it should appear on your verified digital certificates.
              </p>
              <ProfileManagerForm
                initialFullName={user.fullName}
                email={user.email}
                initialHeadline={user.headline}
                initialBio={user.bio}
                initialIsPublicProfile={user.isPublicProfile}
              />
            </div>

            {/* Enrolled Cohorts Card */}
            <div className="bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-md p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">
                  Enrolled Cohorts ({user.enrollments.length})
                </h2>
                <Link
                  href="/courses"
                  className="text-xs font-bold text-sky-400 hover:text-sky-300"
                >
                  Browse more programs
                </Link>
              </div>

              {user.enrollments.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  You are not enrolled in any cohorts yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {user.enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-4 rounded-2xl border border-white/10 bg-[#050B1E]/60 flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">
                          {enr.course.batchTag}
                        </span>
                        <h3 className="text-xs font-bold text-white">
                          {enr.course.title}
                        </h3>
                        <span className="text-[11px] text-slate-400">
                          Progress: {enr.progressPct}%
                        </span>
                      </div>
                      <Link
                        href={`/learn/${enr.course.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-sky-200 bg-sky-500/15 border border-sky-400/30 hover:bg-sky-500/25 px-3 py-1.5 rounded-xl transition shrink-0"
                      >
                        <span>Resume</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Verified Certificates */}
          <div className="space-y-6">
            <div className="bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-md p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h2 className="text-sm font-bold text-white">
                  Verified Certificates ({user.certificates.length})
                </h2>
              </div>

              {user.certificates.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <div className="w-10 h-10 rounded-full bg-white/[0.06] text-slate-400 flex items-center justify-center mx-auto">
                    <Award className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200">No credentials earned yet</p>
                  <p className="text-[11px] text-slate-400">
                    Complete all weekly lessons and clear the final CBT assessment to unlock digital certificates.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {user.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-emerald-300 uppercase tracking-wider font-mono">
                          {cert.certificateCode}
                        </span>
                        <span className="text-emerald-200 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                          {cert.scorePct}% Score
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-white line-clamp-2">
                        {cert.course.title}
                      </h3>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">
                          Issued{" "}
                          {new Date(cert.issuedAt).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <Link
                          href={`/certificates/${cert.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-sky-200"
                        >
                          <span>View Official</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
