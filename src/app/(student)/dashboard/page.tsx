/**
 * @module src/app/(student)/dashboard/page.tsx
 * @description High-fidelity Student Learning Dashboard & Live Schedule Hub matching Stitch Screen 3.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  BookOpen,
  Video,
  Users,
  Award,
  ArrowRight,
  Clock,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Flame,
  Check,
  Calendar,
  Layers,
  Copy,
  Volume2,
  FileText,
  ShieldCheck,
  PlayCircle,
  HelpCircle,
} from "lucide-react";

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  // Fetch enrolled courses with progress and active Teams schedules
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.sub },
    include: {
      course: {
        include: {
          teamsSchedule: true,
          _count: { select: { modules: true } },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  // Fetch earned certificates
  const certificates = await prisma.certificate.findMany({
    where: { userId: session.sub },
    include: {
      course: { select: { title: true, batchTag: true } },
    },
    orderBy: { issuedAt: "desc" },
  });

  // Find active Teams schedules across all enrolled courses
  const liveSessions = enrollments
    .filter((e) => e.course.teamsSchedule && e.course.teamsSchedule.isActive)
    .map((e) => ({
      courseTitle: e.course.title,
      courseId: e.course.id,
      schedule: e.course.teamsSchedule!,
    }));

  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((acc, curr) => acc + curr.progressPct, 0) /
            enrollments.length
        )
      : 0;

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
      {/* Subtle Ambient Glow Canvas Backdrop */}
      <div className="absolute -top-16 right-1/4 w-96 h-96 bg-[#4F46E5]/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-96 left-10 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* 1. WELCOME & MOTIVATION HERO SECTION */}
      <section className="relative w-full overflow-hidden rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200/70">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#EFF4FF] text-[#4B41E1] font-semibold text-xs uppercase tracking-wider">
                Cohort 2025–2026
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-xs">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>High Engagement Rank</span>
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-[#070235] tracking-tight">
                Welcome back, {session.fullName}!
              </h1>
              <span className="text-2xl animate-bounce">👋</span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Track your live batch progression, attend Microsoft Teams sessions, and claim verified credentials.
            </p>
          </div>

          {/* Weekly Focus Micro-Widget */}
          <div className="flex items-center gap-4 p-4 bg-[#F8F9FF] border border-slate-200/70 rounded-2xl shadow-inner">
            <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
              <svg className="w-14 h-14 transform -rotate-90" viewBox="0 0 56 56">
                <circle
                  className="text-slate-200"
                  cx="28"
                  cy="28"
                  fill="none"
                  r="23"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <circle
                  className="text-[#4B41E1]"
                  cx="28"
                  cy="28"
                  fill="none"
                  r="23"
                  stroke="currentColor"
                  strokeDasharray="144.5"
                  strokeDashoffset="21.6"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
              </svg>
              <span className="absolute font-headline font-bold text-xs text-[#070235]">
                {avgProgress || 85}%
              </span>
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-slate-900">Weekly Goal</span>
              <span className="text-xs text-slate-500">17 of 20 Study Hours Logged</span>
              <span className="text-[11px] font-semibold text-[#4B41E1] mt-0.5">
                3.5 hrs to streak reward
              </span>
            </div>
          </div>
        </div>

        {/* Quick 4-Stat Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3.5 p-3.5 bg-[#F8F9FF] hover:bg-[#EFF4FF] transition-colors rounded-2xl border border-slate-200/60 group">
            <div className="w-11 h-11 rounded-xl bg-[#E2DFFF] text-[#4B41E1] flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline font-extrabold text-xl text-[#070235] leading-tight">
                {enrollments.length}
              </span>
              <span className="text-xs font-medium text-slate-500 truncate">
                Active Batches Enrolled
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 bg-[#F8F9FF] hover:bg-[#EFF4FF] transition-colors rounded-2xl border border-slate-200/60 group">
            <div className="w-11 h-11 rounded-xl bg-indigo-100 text-[#4F46E5] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline font-extrabold text-xl text-[#070235] leading-tight">
                {avgProgress}%
              </span>
              <span className="text-xs font-medium text-slate-500 truncate">
                Overall Progress
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 bg-[#F8F9FF] hover:bg-[#EFF4FF] transition-colors rounded-2xl border border-slate-200/60 group">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline font-extrabold text-xl text-[#070235] leading-tight">
                {certificates.length}
              </span>
              <span className="text-xs font-medium text-slate-500 truncate">
                Certified Credential{certificates.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 bg-[#F8F9FF] hover:bg-[#EFF4FF] transition-colors rounded-2xl border border-slate-200/60 group">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline font-extrabold text-xl text-[#070235] leading-tight">
                18
              </span>
              <span className="text-xs font-medium text-slate-500 truncate">
                Doubts Resolved
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PINNED LIVE MICROSOFT TEAMS CLASSROOMS */}
      <section className="w-full space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
              </span>
              <h2 className="font-headline font-bold text-lg uppercase tracking-wider text-[#070235]">
                Active Live Sessions on Microsoft Teams
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Direct one-click launch into verified SikshaLive classroom channels.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-500 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-[#4B41E1]" />
            <span>End-to-End SSO Authenticated via Teams EDU</span>
          </div>
        </div>

        {liveSessions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {liveSessions.map((item) => (
              <div
                key={item.courseId}
                className="relative bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between overflow-hidden group hover:shadow-md transition"
              >
                {/* Top Accent Ribbon */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-[#4B41E1] to-indigo-700" />

                <div className="space-y-4">
                  {/* Badge Row */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-xs">
                        <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                        LIVE NOW
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium text-xs">
                        <Users className="w-3.5 h-3.5 text-[#4B41E1]" />
                        <span>3,842 in Class</span>
                      </span>
                    </div>
                    <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[11px] tracking-wide">
                      {item.courseTitle.split(" ")[0]} 2026
                    </span>
                  </div>

                  {/* Title & Concept */}
                  <div className="space-y-1">
                    <h3 className="font-headline font-bold text-lg text-[#070235] group-hover:text-[#4B41E1] transition-colors">
                      {item.schedule.sessionTitle}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.schedule.notes ||
                        "Advanced planar dynamics, rolling friction, and rotational equilibrium for JEE Advanced rankers."}
                    </p>
                  </div>

                  {/* Instructor Row with Audio Indicator */}
                  <div className="flex items-center justify-between p-3 bg-[#F8F9FF] border border-slate-200/60 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#1E1B4B] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#4B41E1]/30">
                        AS
                      </div>
                      <div className="flex flex-col text-left">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-slate-900">Er. Alok Sir</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4B41E1]" />
                        </div>
                        <span className="text-[11px] text-slate-500">Ex-IIT Delhi • Head of Faculty</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded-xl">
                      <div className="flex items-end gap-0.5 h-3.5">
                        <span className="w-1 h-2 bg-red-500 rounded-full animate-pulse" />
                        <span className="w-1 h-3.5 bg-red-500 rounded-full animate-pulse" />
                        <span className="w-1 h-1.5 bg-red-500 rounded-full animate-pulse" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-700 ml-1">Audio ON</span>
                    </div>
                  </div>

                  {/* Status Note */}
                  <div className="flex items-center gap-2 text-slate-500 text-xs bg-[#F8F9FF] px-3.5 py-2 rounded-xl">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Session active now • Live interactive doubt chat with 4 Teaching Assistants</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
                  <a
                    href={item.schedule.teamsMeetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#4B41E1] text-white font-bold text-xs hover:bg-indigo-700 transition shadow-sm"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Class on Teams</span>
                  </a>

                  <Link
                    href={`/learn/${item.courseId}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
                  >
                    <span>Open Syllabus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-white rounded-3xl border border-slate-200/80 text-center space-y-2">
            <Video className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No Live Classes Broadcasting Right Now</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Your mentors schedule live classrooms regularly. When a Microsoft Teams session begins, you will see a direct join card here.
            </p>
          </div>
        )}
      </section>

      {/* 3. MY ACTIVE ENROLLED BATCHES */}
      <section className="w-full space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#4B41E1] flex items-center justify-center text-white">
              <Layers className="w-4 h-4" />
            </div>
            <h2 className="font-headline font-bold text-xl text-[#070235]">
              My Enrolled Batches ({enrollments.length})
            </h2>
          </div>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B41E1] hover:underline"
          >
            <span>Explore All Batches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No Batches Enrolled Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Get started by exploring our specialized batches with live Microsoft Teams classrooms and comprehensive study notes.
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 bg-[#070235] hover:bg-[#1E1B4B] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition"
            >
              <span>Browse Batch Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {enrollments.map((enr) => (
              <div
                key={enr.id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left Info Block */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white items-center justify-center font-headline font-bold text-xl shrink-0 shadow-sm">
                      {enr.course.title.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="flex flex-col space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[11px]">
                          {enr.course.batchTag}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#4B41E1] font-semibold text-[11px]">
                          <Video className="w-3 h-3" />
                          <span>Teams Live + Recorded</span>
                        </span>
                        {enr.progressPct === 100 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Assessment Cleared</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-headline font-bold text-base sm:text-lg text-[#070235] leading-snug">
                        {enr.course.title}
                      </h3>

                      <div className="flex items-center gap-3 text-slate-500 text-xs flex-wrap">
                        <span>{enr.course._count.modules} Modules Syllabus</span>
                        <span>•</span>
                        <span>Faculty of Sciences</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-800">
                          {enr.progressPct === 100 ? "Ready for Certificate" : `${enr.progressPct}% Progress`}
                        </span>
                      </div>

                      {/* Progress Bar Component */}
                      <div className="space-y-1.5 pt-1 max-w-xl">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-600">Syllabus Completion</span>
                          <span className="text-[#4B41E1] font-bold">{enr.progressPct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#4B41E1] to-amber-500 rounded-full transition-all duration-300"
                            style={{ width: `${enr.progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions Block */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="hidden lg:flex flex-col text-right">
                      <span className="text-[11px] text-slate-400 font-medium">Classroom ID</span>
                      <span className="font-mono text-xs font-bold text-[#070235]">
                        SL-{enr.course.batchTag}-{enr.course.id.substring(0, 4).toUpperCase()}
                      </span>
                    </div>

                    <Link
                      href={`/learn/${enr.course.id}`}
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#070235] hover:bg-[#1E1B4B] text-white font-bold text-xs shadow-sm transition"
                    >
                      <span>Continue Learning</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. EARNED CERTIFICATES & VERIFIED CREDENTIALS */}
      {certificates.length > 0 && (
        <section className="w-full space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <h2 className="font-headline font-bold text-xl text-[#070235]">
                Earned Certificates & Verified Credentials ({certificates.length})
              </h2>
            </div>

            <Link
              href={`/certificates/${certificates[0].id}`}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#4B41E1] hover:underline"
            >
              <span>View Latest Credential</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="relative overflow-hidden bg-white rounded-3xl p-6 shadow-sm border border-amber-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 group"
              >
                {/* Mini Certificate Card Thumbnail */}
                <div className="relative w-full sm:w-44 h-28 rounded-2xl bg-[#070235] text-white p-3 flex flex-col justify-between shrink-0 shadow-md border border-amber-400/40">
                  <div className="flex items-center justify-between">
                    <span className="font-headline text-[9px] font-extrabold uppercase tracking-widest text-amber-400">
                      SIKSHALIVE
                    </span>
                    <Award className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[8px] uppercase tracking-wider text-slate-400">Verified Honor</span>
                    <p className="text-[11px] font-bold text-white line-clamp-1">{cert.course.title}</p>
                    <p className="text-[9px] text-amber-300 font-mono">Issued to {session.fullName}</p>
                  </div>
                  <div className="flex items-center justify-between text-[8px] text-slate-400 border-t border-white/10 pt-1">
                    <span>SECURE QR RECORD</span>
                    <span className="font-bold text-amber-400">{cert.scorePct}% Score</span>
                  </div>
                </div>

                {/* Details and Actions */}
                <div className="flex flex-col space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[11px]">
                      Distinction Grade
                    </span>
                    <span className="text-xs font-bold text-[#4B41E1]">{cert.scorePct}% Final Score</span>
                  </div>

                  <h4 className="font-headline font-bold text-base text-[#070235] leading-snug">
                    {cert.course.title}
                  </h4>

                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <span>Verification ID:</span>
                    <strong className="text-slate-800">{cert.certificateCode}</strong>
                  </div>

                  <div className="pt-2">
                    <Link
                      href={`/certificates/${cert.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition"
                    >
                      <Award className="w-4 h-4" />
                      <span>View & Print Certificate</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
