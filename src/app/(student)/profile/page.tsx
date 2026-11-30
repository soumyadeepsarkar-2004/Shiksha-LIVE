/**
 * @module src/app/(student)/profile/page.tsx
 * @description Student & Faculty Account Profile Management.
 * Empowers learners to manage credentials, update certification legal names,
 * and review all enrolled cohorts and verified certificates.
 */
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ProfileManagerForm from "@/components/student/ProfileManagerForm";
import {
  User,
  Shield,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  ArrowRight,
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

  return (
    <div className="flex-1 w-full bg-[#F5F7FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-[#5E5E5E]">
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#1F1F1F]">Account Settings &amp; Profile</span>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl border border-[#E1E6EB] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-xl ring-4 ring-[#0056D2]/10 shadow-sm shrink-0">
              {user.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#1F1F1F]">
                  {user.fullName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#0056D2] border border-blue-200">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-[#5E5E5E]">{user.email}</p>
              <div className="flex items-center gap-4 text-[11px] text-[#5E5E5E] pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Joined {new Date(user.createdAt).toLocaleDateString([], { month: "short", year: "numeric" })}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#0056D2]" />
                  <span>{user.enrollments.length} Enrolled Cohorts</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{user.certificates.length} Verified Credentials</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile Update Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E1E6EB] p-6 shadow-sm">
              <h2 className="text-sm font-bold text-[#1F1F1F] mb-1">
                Personal Credentials &amp; Legal Name
              </h2>
              <p className="text-xs text-[#5E5E5E] mb-6">
                Update your legal name as it should appear on your verified digital certificates.
              </p>
              <ProfileManagerForm initialFullName={user.fullName} email={user.email} />
            </div>

            {/* Enrolled Cohorts Card */}
            <div className="bg-white rounded-2xl border border-[#E1E6EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1F1F1F]">
                  Enrolled Cohorts ({user.enrollments.length})
                </h2>
                <Link
                  href="/courses"
                  className="text-xs font-bold text-[#0056D2] hover:underline"
                >
                  Browse more programs
                </Link>
              </div>

              {user.enrollments.length === 0 ? (
                <p className="text-xs text-[#5E5E5E] py-4 text-center">
                  You are not enrolled in any cohorts yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {user.enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-3.5 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#0056D2] uppercase tracking-wider">
                          {enr.course.batchTag}
                        </span>
                        <h3 className="text-xs font-bold text-slate-800">
                          {enr.course.title}
                        </h3>
                        <span className="text-[11px] text-slate-500">
                          Progress: {enr.progressPct}%
                        </span>
                      </div>
                      <Link
                        href={`/learn/${enr.course.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0056D2] bg-white border border-[#0056D2]/30 hover:bg-blue-50 px-3 py-1.5 rounded-md transition shadow-xs shrink-0"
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
            <div className="bg-white rounded-2xl border border-[#E1E6EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-emerald-600" />
                <h2 className="text-sm font-bold text-[#1F1F1F]">
                  Verified Certificates ({user.certificates.length})
                </h2>
              </div>

              {user.certificates.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <Award className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">No credentials earned yet</p>
                  <p className="text-[11px] text-slate-500">
                    Complete all weekly lessons and score 70%+ on final CBT assessments to unlock digital certificates.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {user.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-emerald-800 uppercase tracking-wider font-mono">
                          {cert.certificateCode}
                        </span>
                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          {cert.scorePct}% Score
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 line-clamp-2">
                        {cert.course.title}
                      </h3>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">
                          Issued {new Date(cert.issuedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                        <Link
                          href={`/certificates/${cert.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0056D2] hover:underline"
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
