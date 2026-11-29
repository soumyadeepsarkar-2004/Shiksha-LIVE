/**
 * @module src/app/(student)/dashboard/page.tsx
 * @description Student learning hub, active enrolled batches, live Teams banner, and certificates.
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#1E1B4B] to-indigo-900 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
            Student Learning Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight">
            Welcome back, {session.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Track your progress, join live classes on Microsoft Teams, and unlock your credentials.
          </p>
        </div>

        <Link
          href="/courses"
          className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs shadow transition whitespace-nowrap"
        >
          <span>Explore More Batches</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Pinned Microsoft Teams Live Schedule Banner */}
      {liveSessions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-950">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Active Live Microsoft Teams Classrooms</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveSessions.map((item) => (
              <div
                key={item.courseId}
                className="bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center space-x-1.5 text-[11px] font-bold text-red-600 bg-red-100/80 px-2 py-0.5 rounded-full animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-red-600" />
                      <span>LIVE CLASS</span>
                    </span>
                    <span className="text-xs font-semibold text-indigo-900 truncate max-w-[200px]">
                      {item.courseTitle}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900">
                    {item.schedule.sessionTitle}
                  </h3>

                  {item.schedule.notes && (
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.schedule.notes}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-indigo-200/60 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Scheduled in Microsoft Teams
                  </span>
                  <a
                    href={item.schedule.teamsMeetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition"
                  >
                    <span>Join Class</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enrolled Courses Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">My Active Courses ({enrollments.length})</h2>
        </div>

        {enrollments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Batches Enrolled Yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You haven&apos;t enrolled in any courses yet. Browse our live batches and start learning today.
            </p>
            <Link
              href="/courses"
              className="mt-4 inline-flex items-center space-x-1.5 bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow"
            >
              <span>Browse Course Catalog</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enr) => (
              <div
                key={enr.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                      {enr.course.batchTag}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {enr.course.deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 line-clamp-2 leading-snug">
                    {enr.course.title}
                  </h3>

                  {/* Progress Bar */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                      <span>Course Progress</span>
                      <span className="text-indigo-600">{enr.progressPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${enr.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    {enr.course._count.modules} Modules
                  </span>
                  <Link
                    href={`/learn/${enr.course.id}`}
                    className="inline-flex items-center space-x-1 text-xs font-bold bg-indigo-950 hover:bg-indigo-900 text-white px-3.5 py-2 rounded-xl transition shadow-sm"
                  >
                    <span>Continue Learning</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Earned Credentials & Certificates */}
      {certificates.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-slate-200">
          <div className="flex items-center space-x-2 text-slate-900">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-black tracking-tight">Earned Certificates ({certificates.length})</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="bg-white border-2 border-amber-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                    Verified Credential
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 mt-0.5">{cert.course.title}</h4>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                    <span>Score: <strong>{cert.scorePct}%</strong></span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-slate-600">{cert.certificateCode}</span>
                  </div>
                </div>

                <Link
                  href={`/certificates/${cert.id}`}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-xl shadow transition"
                >
                  <Award className="w-4 h-4" />
                  <span>View & Print</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
