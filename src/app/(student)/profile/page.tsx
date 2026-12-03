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
import EmailVerificationBanner from "@/components/auth/EmailVerificationBanner";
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
  IdCard,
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
    <div className="flex-1 w-full bg-[#FAFBF8] text-[#084036] py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-[#4B5B56]">
          <Link href="/dashboard" className="hover:text-[#084036] transition">
            Dashboard
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#084036]">Account Settings &amp; Profile</span>
        </div>

        {/* Profile Header Card */}
        <div className="bg-[#084036] text-white rounded-3xl p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(8,64,54,0.3)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-2xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center font-headline font-semibold text-xl shrink-0">
              {user.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-headline font-medium text-white">
                  {user.fullName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#8EF3B8]/20 text-[#8EF3B8] border border-[#8EF3B8]/30">
                  {user.role}
                </span>
                {user.emailVerified ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#8EF3B8] text-[#084036]">
                    Email Verified
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-300/20 text-amber-200 border border-amber-300/40">
                    Unverified Email
                  </span>
                )}
              </div>
              <p className="text-xs text-[#C9E5DC]">{user.email}</p>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#C9E5DC] pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#8EF3B8]" />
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
                  <BookOpen className="w-3.5 h-3.5 text-[#8EF3B8]" />
                  <span>{user.enrollments.length} Enrolled Cohorts</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#8EF3B8]" />
                  <span>{user.certificates.length} Verified Credentials</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/id-card"
              className="btn-mint px-4 py-2 text-xs gap-1.5"
            >
              <IdCard className="w-3.5 h-3.5" />
              <span>Official ID Card</span>
            </Link>
            <CopyProfileLinkButton path={`/scholar/${user.id}`} />
            <Link
              href={`/scholar/${user.id}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white transition"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {!user.emailVerified && <EmailVerificationBanner email={user.email} />}

        {/* Earned Achievement Badges Showcase */}
        <div className="bg-[#F4F3E8] rounded-3xl border border-[#E6E8E0] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#084036]" />
              <h2 className="text-sm font-headline font-semibold text-[#084036]">
                Your Achievement Badges ({badges.length})
              </h2>
            </div>
            <span className="text-[11px] text-[#4B5B56]">
              Visible on <code className="text-[#084036] font-mono bg-white px-2 py-0.5 rounded border border-[#E6E8E0]">/scholar/{user.id}</code>
            </span>
          </div>

          {badges.length === 0 ? (
            <p className="text-xs text-[#4B5B56]">
              Enroll in a cohort and pass certification exams to unlock verified profile badges.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className="p-4 rounded-2xl border border-[#E6E8E0] bg-white space-y-1 shadow-sm"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#084036]">
                    <Sparkles className="w-3.5 h-3.5 text-[#147A65] shrink-0" />
                    <span>{badge.title}</span>
                  </div>
                  <p className="text-[11px] text-[#4B5B56]">{badge.subtitle}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile Update Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 shadow-sm">
              <h2 className="text-sm font-headline font-semibold text-[#084036] mb-1">
                Personal Credentials &amp; Public Showcase
              </h2>
              <p className="text-xs text-[#4B5B56] mb-6">
                Update your legal name (printed on certificates) and customize your public Scholar Profile.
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
            <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-headline font-semibold text-[#084036]">
                  Enrolled Cohorts ({user.enrollments.length})
                </h2>
                <Link
                  href="/courses"
                  className="text-xs font-semibold text-[#147A65] hover:underline"
                >
                  Browse more programs
                </Link>
              </div>

              {user.enrollments.length === 0 ? (
                <p className="text-xs text-[#6D7D77] py-4 text-center">
                  You are not enrolled in any cohorts yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {user.enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-4 rounded-2xl border border-[#E6E8E0] bg-[#FAFBF8] flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-semibold text-[#147A65] uppercase tracking-wider">
                          {enr.course.batchTag}
                        </span>
                        <h3 className="text-xs font-semibold text-[#084036]">
                          {enr.course.title}
                        </h3>
                        <span className="text-[11px] text-[#6D7D77]">
                          Progress: {enr.progressPct}%
                        </span>
                      </div>
                      <Link
                        href={`/learn/${enr.course.id}`}
                        className="btn-forest gap-1 text-xs px-4 py-1.5 shrink-0"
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
            <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-[#084036]" />
                <h2 className="text-sm font-headline font-semibold text-[#084036]">
                  Verified Certificates ({user.certificates.length})
                </h2>
              </div>

              {user.certificates.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#F3F2E7] text-[#084036] flex items-center justify-center mx-auto">
                    <Award className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#084036]">No credentials earned yet</p>
                  <p className="text-[11px] text-[#4B5B56]">
                    Complete all weekly lessons and clear the final CBT assessment to unlock digital certificates.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {user.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 rounded-2xl border border-[#A7EBC0] bg-[#E7FCEB]/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold">
                        <span className="text-[#084036] uppercase tracking-wider font-mono">
                          {cert.certificateCode}
                        </span>
                        <span className="bg-[#084036] text-[#8EF3B8] px-2.5 py-0.5 rounded-full">
                          {cert.scorePct}% Score
                        </span>
                      </div>
                      <h3 className="text-xs font-semibold text-[#084036] line-clamp-2">
                        {cert.course.title}
                      </h3>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] text-[#4B5B56]">
                          Issued{" "}
                          {new Date(cert.issuedAt).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <Link
                          href={`/certificates/${cert.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#084036] hover:underline"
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
