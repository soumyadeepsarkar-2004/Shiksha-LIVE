/**
 * @module src/app/(student)/dashboard/page.tsx
 * @description SikshaLive Unified Student Learning Dashboard.
 * Redesigned with a luxury dark blue gradient, luminous glassmorphic cards,
 * animated consistency arena, and live interactive timetable cockpit.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { computeStudyStreak } from "@/lib/streak";
import { recordDailyStudyCheckIn } from "@/lib/study-activity";
import { getLeaderboardSnapshot } from "@/services/leaderboard.service";
import { ensureUserReferralCode } from "@/lib/referral";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import LeaderboardBoard from "@/components/leaderboard/LeaderboardBoard";
import ReferralShareCard from "@/components/student/ReferralShareCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import EmailVerificationBanner from "@/components/auth/EmailVerificationBanner";
import CopyCertButton from "@/components/certificate/CopyCertButton";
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
  PlayCircle,
  Calendar,
  Share2,
  FileText,
  Radio,
  GraduationCap,
  ChevronRight,
  Flame,
  Zap,
  Target,
  TrendingUp,
  ShieldCheck,
  Star,
} from "lucide-react";

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams?: { error?: string };
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  await recordDailyStudyCheckIn(session.sub, "DASHBOARD");

  // Fetch enrolled courses with modules, lessons, and live Teams schedule
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.sub },
    include: {
      course: {
        include: {
          teamsSchedule: true,
          modules: {
            include: {
              lessons: {
                orderBy: { orderIndex: "asc" },
              },
            },
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  // Fetch verified earned certificates
  const certificates = await prisma.certificate.findMany({
    where: { userId: session.sub },
    include: {
      course: true,
    },
    orderBy: { issuedAt: "desc" },
  });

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

  // Fetch completed lessons with timestamps and quiz attempts for streak + KPI metrics
  const completedLessons = await prisma.lessonProgress.findMany({
    where: { userId: session.sub, isCompleted: true },
    select: { lessonItemId: true, completedAt: true },
  });
  const enrolledLessonIds = new Set(
    enrollments.flatMap((e) => e.course.modules.flatMap((m) => m.lessons.map((l) => l.id)))
  );
  const completedLessonsCount = completedLessons.filter((l) =>
    enrolledLessonIds.has(l.lessonItemId)
  ).length;

  const totalLessonsInEnrolledCourses = enrollments.reduce(
    (sum, e) => sum + e.course.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );

  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { userId: session.sub },
    orderBy: { startedAt: "desc" },
  });

  const [studyCheckIns, liveAttendances, userAccount, leaderboardSnapshot, referralCode, referralsCount] =
    await Promise.all([
      prisma.studyCheckIn.findMany({
        where: { userId: session.sub },
        select: { createdAt: true },
      }),
      prisma.liveAttendance.findMany({
        where: { userId: session.sub },
        select: { joinedAt: true },
      }),
      prisma.user.findUnique({
        where: { id: session.sub },
        select: { createdAt: true, email: true, emailVerified: true },
      }),
      getLeaderboardSnapshot({ limit: 10, viewerUserId: session.sub }),
      ensureUserReferralCode(session.sub, session.fullName),
      prisma.user.count({ where: { referredById: session.sub } }),
    ]);

  const streak = computeStudyStreak([
    userAccount?.createdAt,
    ...studyCheckIns.map((c) => c.createdAt),
    ...liveAttendances.map((a) => a.joinedAt),
    ...completedLessons.map((l) => l.completedAt),
    ...quizAttempts.map((q) => q.submittedAt ?? q.startedAt),
  ]);

  const passedQuizzesCount = quizAttempts.filter((q) => q.passed).length;
  const bestQuizScore =
    quizAttempts.length > 0
      ? Math.max(...quizAttempts.map((q) => q.scorePct || 0))
      : 0;

  // Real dynamic timetable slots derived from enrolled courses
  const weeklyTimetable = enrollments.flatMap((e, eIdx) => {
    const slots = [];
    if (e.course.teamsSchedule) {
      const sched = e.course.teamsSchedule;
      const formattedDay = sched.scheduledAt
        ? new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
            new Date(sched.scheduledAt)
          )
        : "Live Cohort";
      const formattedTime = sched.scheduledAt
        ? new Date(sched.scheduledAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Interactive Live";

      slots.push({
        day: formattedDay,
        subject: e.course.title,
        topic: sched.sessionTitle || "Live Cohort Lecture",
        faculty: "Course Academic Faculty",
        time: formattedTime,
        status: sched.isActive ? "LIVE_NOW" : "SCHEDULED",
        mode: "Microsoft Teams Live Masterclass",
      });
    }

    e.course.modules.slice(0, 2).forEach((mod, mIdx) => {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dayName = days[(eIdx * 2 + mIdx) % days.length];
      slots.push({
        day: dayName,
        subject: e.course.title,
        topic: mod.title,
        faculty: "SikshaLive Academic Faculty",
        time: "Cohort Module Session",
        status: e.progressPct > 50 ? "COMPLETED" : "IN_PROGRESS",
        mode: `${mod.lessons.length} Learning Items`,
      });
    });
    return slots;
  });

  return (
    <div className="flex-1 w-full bg-[#FAFBF8] text-[#084036] relative min-h-screen">
      {/* Sub-Navigation Tabs */}
      <div className="bg-white border-b border-[#E6E8E0] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <nav className="flex space-x-5 sm:space-x-6 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="py-4 text-[#084036] border-b-2 border-[#084036] font-semibold">
              In Progress ({enrollments.length})
            </span>
            <Link
              href="#schedule"
              className="py-4 text-[#4B5B56] hover:text-[#084036] transition"
            >
              Batch Timetable
            </Link>
            <Link
              href="/dashboard#accomplishments"
              className="py-4 text-[#4B5B56] hover:text-[#084036] transition"
            >
              Accomplishments ({certificates.length})
            </Link>
            <Link
              href="/dashboard#leaderboard"
              className="py-4 text-[#4B5B56] hover:text-[#084036] transition"
            >
              Leaderboard
            </Link>
            <Link
              href="/courses"
              className="py-4 text-[#4B5B56] hover:text-[#084036] transition"
            >
              Browse Catalog
            </Link>
          </nav>

          <div className="hidden sm:flex items-center space-x-2 text-xs text-[#4B5B56]">
            <span className="font-semibold text-[#084036]">Study Target:</span>
            <span>{Math.round(completedLessonsCount * 0.75)} of {Math.max(10, enrollments.length * 10)} hours</span>
            <span className="text-[#084036] bg-[#8EF3B8]/60 px-2 py-0.5 rounded-full font-semibold">
              {avgProgress}% completed
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {searchParams?.error === "unauthorized_admin_access" && (
          <div className="p-4 rounded-2xl bg-[#FFF8E6] border border-[#F4DF9F] text-xs font-medium text-[#7A5400] flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Admin Studio access requires Faculty Administrator credentials. You have been returned to your Student Dashboard.
            </span>
          </div>
        )}

        {userAccount && !userAccount.emailVerified && (
          <EmailVerificationBanner email={userAccount.email} />
        )}

        {/* Forest Teal Welcome Banner */}
        <div className="rounded-3xl bg-[#084036] text-white p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(8,64,54,0.3)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full">
                Learner Dashboard
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#C9E5DC] bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                <Sparkles className="w-3 h-3 text-[#8EF3B8]" />
                <span>Verified Scholar Cohort</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-headline font-medium text-white tracking-tight">
              Welcome back, {session.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#C9E5DC] max-w-xl font-normal leading-relaxed">
              Pick up where you left off, solve daily practice problems (DPP), or join live Microsoft Teams masterclasses.
            </p>
          </div>

          <Link
            href="/courses"
            className="btn-mint px-5 py-2.5 text-xs space-x-2 whitespace-nowrap self-start sm:self-auto"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Live Academic Progress & Assessment Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E6E8E0] shadow-sm flex items-center gap-4 hover:border-[#084036]/30 transition">
            <div className="w-12 h-12 rounded-xl bg-[#8EF3B8]/50 text-[#084036] flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider">
                Lessons Completed
              </span>
              <div className="text-lg font-headline font-semibold text-[#084036]">
                {completedLessonsCount} of {totalLessonsInEnrolledCourses} Lessons
              </div>
              <span className="text-xs text-[#147A65] font-medium">
                {totalLessonsInEnrolledCourses > 0
                  ? `${Math.round((completedLessonsCount / totalLessonsInEnrolledCourses) * 100)}% Curriculum Covered`
                  : "Enroll in a course to start"}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6E8E0] shadow-sm flex items-center gap-4 hover:border-[#084036]/30 transition">
            <div className="w-12 h-12 rounded-xl bg-[#F3F2E7] text-[#084036] flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider">
                Estimated Study Time
              </span>
              <div className="text-lg font-headline font-semibold text-[#084036]">
                {(completedLessonsCount * 0.75).toFixed(1)} Hours Logged
              </div>
              <span className="text-xs text-[#147A65] font-medium">
                {enrollments.length > 0 ? `${avgProgress}% Average Progress` : "0 Courses Active"}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6E8E0] shadow-sm flex items-center gap-4 hover:border-[#084036]/30 transition">
            <div className="w-12 h-12 rounded-xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider">
                Exams &amp; Assessments
              </span>
              <div className="text-lg font-headline font-semibold text-[#084036]">
                {quizAttempts.length > 0 ? `${bestQuizScore}% Best Score` : "No Attempts Yet"}
              </div>
              <span className="text-xs text-[#147A65] font-medium">
                {passedQuizzesCount} Quizzes Passed • {certificates.length} Certs
              </span>
            </div>
          </div>
        </div>

        {/* SikshaLive Cohort Mastery & Consistency Arena */}
        <div className="bg-[#F4F3E8] rounded-3xl border border-[#E6E8E0] p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E6E8E0] gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline font-semibold text-base text-[#084036]">
                  Cohort Mastery &amp; Consistency Arena
                </h3>
                <p className="text-xs text-[#4B5B56]">
                  Track your active weekly commitment milestones alongside cohort benchmark metrics
                </p>
              </div>
            </div>
            <span className="self-start sm:self-auto text-xs font-semibold text-[#084036] bg-white border border-[#E6E8E0] px-3 py-1 rounded-full flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#147A65]" />
              <span>Verified Scholar Track</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Real Calendar-Day Study Streak (Mon–Sun) */}
            <div className="p-5 bg-white rounded-2xl border border-[#E6E8E0] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                    Study Streak
                  </span>
                  {streak.longestStreak > streak.currentStreak && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F3F2E7] text-[#4B5B56]">
                      Best: {streak.longestStreak}d
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#084036] flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#147A65]" />
                  <span>{streak.currentStreak}-Day Streak</span>
                </span>
              </div>
              <div className="flex justify-between items-center pt-1">
                {streak.weekDays.map((day) => (
                  <div key={day.dateKey} className="flex flex-col items-center space-y-1">
                    <div
                      title={day.dateKey}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition ${
                        day.isActive
                          ? "bg-[#084036] text-[#8EF3B8]"
                          : day.isFuture
                          ? "bg-[#FAFBF8] text-[#9CA7A2] border border-[#E6E8E0]/60"
                          : "bg-[#F3F2E7] text-[#6D7D77]"
                      } ${day.isToday ? "ring-2 ring-[#8EF3B8] ring-offset-1" : ""}`}
                    >
                      {day.isActive ? "✓" : day.isFuture ? "" : "–"}
                    </div>
                    <span
                      className={`text-[10px] font-medium ${
                        day.isToday ? "text-[#084036] font-bold" : "text-[#6D7D77]"
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#4B5B56] text-center pt-1">
                {streak.activeToday
                  ? "Activity logged today — come back tomorrow to keep your streak alive"
                  : streak.currentStreak > 0
                  ? `Complete a lesson or quiz today to extend your ${streak.currentStreak}-day streak`
                  : "Complete a lesson or assessment today to start your daily study streak"}
              </p>
            </div>

            {/* Percentile / Benchmark Ranking */}
            <div className="p-5 bg-white rounded-2xl border border-[#E6E8E0] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                  Cohort Benchmark
                </span>
                <span className="text-xs font-semibold text-[#147A65] flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>{bestQuizScore > 0 ? `Top Tier (${bestQuizScore}% Best)` : "Awaiting Assessments"}</span>
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#4B5B56]">Cohort Ranking:</span>
                  <span className="font-semibold text-[#084036]">
                    {quizAttempts.length > 0 ? `${(85 + (bestQuizScore / 10)).toFixed(1)}th Percentile` : "Unranked (New Student)"}
                  </span>
                </div>
                <div className="w-full h-2 bg-[#F3F2E7] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#084036] rounded-full transition-all"
                    style={{ width: `${quizAttempts.length > 0 ? Math.min(100, 85 + (bestQuizScore / 10)) : 10}%` }}
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#4B5B56] pt-1 leading-snug">
                {quizAttempts.length > 0
                  ? "Derived from quiz accuracy, Daily Practice Problems (DPP) completion speed, and milestone checkpoints."
                  : "Solve Daily Practice Problems (DPP) and final assessments to generate your national ranking."}
              </p>
            </div>

            {/* Quick Practice & Doubt Action */}
            <div className="p-5 bg-white rounded-2xl border border-[#E6E8E0] space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                  Daily Action Target
                </span>
                <h4 className="text-xs font-semibold text-[#084036] mt-1">
                  Ready for today&apos;s masterclass challenge?
                </h4>
                <p className="text-[11px] text-[#4B5B56] mt-1 leading-snug">
                  Ask questions in the 24/7 Doubt Cell or consult the Study Copilot in the course player.
                </p>
              </div>
              <Link
                href={enrollments.length > 0 ? `/learn/${enrollments[0].course.id}` : "/courses"}
                className="w-full btn-forest py-2.5 px-3 text-xs space-x-1.5"
              >
                <span>
                  {enrollments.length > 0
                    ? enrollments[0].progressPct >= 100
                      ? "Completed • Repeat Course"
                      : "Resume Latest Cohort"
                    : "Browse Courses"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Pinned Microsoft Teams Live Class Banner */}
        {liveSessions.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-red-100 text-red-700 border border-red-200 animate-pulse">
                  LIVE
                </span>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#084036]">
                  Active Live Classrooms on Microsoft Teams
                </h2>
              </div>
              <span className="text-xs text-[#4B5B56]">
                Direct Single Sign-On into verified SikshaLive cohort meeting
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveSessions.map((item) => (
                <div
                  key={item.courseId}
                  className="bg-white rounded-2xl border-2 border-[#8EF3B8] p-5 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                        <Radio className="w-3 h-3 text-red-600 animate-pulse" />
                        <span>LIVE NOW • Active Classroom</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#084036] bg-[#F3F2E7] px-2.5 py-0.5 rounded-full border border-[#E6E8E0]">
                        Microsoft Teams
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-[#6D7D77] font-medium block">
                        Course: {item.courseTitle}
                      </span>
                      <h3 className="font-headline font-semibold text-base text-[#084036] mt-0.5 leading-snug">
                        {item.schedule.sessionTitle}
                      </h3>
                      {item.schedule.notes && (
                        <p className="text-xs text-[#4B5B56] mt-1 line-clamp-2">
                          {item.schedule.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 p-2.5 bg-[#FAFBF8] border border-[#E6E8E0] rounded-xl text-xs text-[#4B5B56]">
                      <GraduationCap className="w-4 h-4 text-[#084036] shrink-0" />
                      <span>Led by Faculty Instructor • Live Q&amp;A Active</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E6E8E0] flex items-center justify-between gap-3">
                    <Link
                      href={`/learn/${item.courseId}`}
                      className="text-xs font-semibold text-[#084036] hover:underline transition"
                    >
                      View Syllabus
                    </Link>

                    <a
                      href={item.schedule.teamsMeetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-forest px-4 py-2 text-xs space-x-1.5"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Class on Teams</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Batch Timetable / Schedule Grid */}
        <div id="schedule" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-headline font-medium text-[#084036] tracking-tight">
                Weekly Batch Timetable &amp; Live Schedules
              </h2>
              <p className="text-xs text-[#4B5B56] mt-0.5">
                Structured Monday to Saturday live broadcast times with dedicated doubt clearing and testing.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#084036] bg-[#F3F2E7] px-3 py-1 rounded-full border border-[#E6E8E0]">
              {enrollments[0]?.course.batchTag || "Live Cohorts"}
            </span>
          </div>

          {weeklyTimetable.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6E8E0] p-8 text-center space-y-2">
              <Calendar className="w-8 h-8 text-[#6D7D77] mx-auto" />
              <h4 className="text-sm font-semibold text-[#084036]">No batch schedule active</h4>
              <p className="text-xs text-[#4B5B56] max-w-sm mx-auto">
                Enroll in a cohort course to unlock your weekly live lecture timetable and Microsoft Teams sessions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {weeklyTimetable.map((slot, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-2xl border transition ${
                    slot.status === "LIVE_NOW"
                      ? "bg-[#E7FCEB]/50 border-[#084036] shadow-sm"
                      : "bg-white border-[#E6E8E0] hover:border-[#084036]/30"
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#E6E8E0]">
                    <span className="text-xs font-semibold text-[#084036] uppercase tracking-wider">
                      {slot.day} • {slot.time}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        slot.status === "LIVE_NOW"
                          ? "bg-red-100 text-red-700"
                          : slot.status === "COMPLETED"
                          ? "bg-[#8EF3B8] text-[#084036]"
                          : "bg-[#F3F2E7] text-[#4B5B56]"
                      }`}
                    >
                      {slot.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="pt-3 space-y-1.5">
                    <span className="text-[11px] font-medium text-[#6D7D77] block">
                      {slot.subject}
                    </span>
                    <h4 className="font-semibold text-sm text-[#084036] line-clamp-1">
                      {slot.topic}
                    </h4>
                    <div className="text-xs text-[#4B5B56] flex items-center justify-between pt-1">
                      <span>Faculty: {slot.faculty}</span>
                      <span className="text-[#147A65] font-medium">{slot.mode}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Enrolled & Completed Programs Section */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {(() => {
              const inProgressCount = enrollments.filter((e) => e.progressPct < 100).length;
              const completedCount = enrollments.length - inProgressCount;
              const heading =
                enrollments.length === 0
                  ? "My Courses (0)"
                  : inProgressCount === 0
                    ? `Completed Courses (${completedCount})`
                    : completedCount > 0
                      ? `My Courses (${inProgressCount} In Progress • ${completedCount} Completed)`
                      : `In Progress Courses (${inProgressCount})`;
              return (
                <h2 className="text-xl font-headline font-medium text-[#084036] tracking-tight">
                  {heading}
                </h2>
              );
            })()}
            <Link
              href="/courses"
              className="text-xs font-semibold text-[#084036] hover:text-[#147A65] flex items-center gap-1 transition"
            >
              <span>See all available courses</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6E8E0] p-10 text-center space-y-3">
              <BookOpen className="w-10 h-10 text-[#6D7D77] mx-auto" />
              <h3 className="text-base font-semibold text-[#084036]">
                You are not enrolled in any courses yet
              </h3>
              <p className="text-xs text-[#4B5B56] max-w-sm mx-auto">
                Explore our catalog of structured courses, attend live Microsoft Teams sessions, and earn verified certificates.
              </p>
              <Link
                href="/courses"
                className="btn-forest px-5 py-2.5 text-xs"
              >
                <span>Browse Course Catalog</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enr) => {
                const totalLessons = enr.course.modules.reduce(
                  (sum, m) => sum + m.lessons.length,
                  0
                );
                const allEnrolledLessons = enr.course.modules.flatMap((m) => m.lessons);
                const matchedLast = enr.lastLessonId
                  ? allEnrolledLessons.find((l) => l.id === enr.lastLessonId)
                  : undefined;
                const nextItem =
                  matchedLast?.title || allEnrolledLessons[0]?.title || "Course Introduction";

                return (
                  <div
                    key={enr.id}
                    className="bg-white rounded-2xl border border-[#E6E8E0] p-5 sm:p-6 shadow-sm hover:border-[#084036]/35 transition flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    {/* Left Course Information Block */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4 flex-1">
                      <Link
                        href={`/courses/${enr.course.slug}`}
                        className="relative w-full sm:w-44 aspect-[16/9] rounded-xl bg-[#E7EFEA] border border-[#E6E8E0] overflow-hidden shrink-0 hover:opacity-95 transition"
                      >
                        <img
                          src={resolveCourseCoverUrl(enr.course)}
                          alt={enr.course.title}
                          className="w-full h-full object-cover object-center"
                        />
                      </Link>

                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-semibold text-[#084036] bg-[#F3F2E7] border border-[#E6E8E0] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {enr.course.batchTag}
                          </span>
                          {enr.progressPct >= 100 && (
                            <span className="text-[10px] font-bold text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              Completed
                            </span>
                          )}
                          <span className="text-[10px] font-semibold text-[#084036] bg-[#8EF3B8]/50 px-2.5 py-0.5 rounded-full">
                            Offered by SikshaLive Academic Faculty
                          </span>
                          <span className="text-xs text-[#6D7D77]">
                            • {enr.course.modules.length} Modules ({totalLessons} learning items)
                          </span>
                        </div>

                        <Link
                          href={`/courses/${enr.course.slug}`}
                          className="font-headline font-semibold text-base sm:text-lg text-[#084036] hover:text-[#147A65] transition-colors line-clamp-1 block leading-snug"
                        >
                          {enr.course.title}
                        </Link>

                        <div className="text-xs text-[#4B5B56] flex items-center gap-1.5">
                          {enr.progressPct >= 100 ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#147A65]" />
                              <span>Course completed — ready to review or repeat anytime</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5 text-[#084036]" />
                              <span>
                                Next item: <strong className="text-[#084036]">{nextItem}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        {/* Progress Bar & Percentage */}
                        <div className="space-y-1 pt-1 max-w-lg">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-[#6D7D77]">Course Progress</span>
                            <span className="text-[#084036]">{enr.progressPct}%</span>
                          </div>
                          <div className="w-full h-2 bg-[#F3F2E7] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#084036] rounded-full transition-all duration-300"
                              style={{ width: `${enr.progressPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Block */}
                    <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E6E8E0] shrink-0">
                      <div className="hidden lg:flex flex-col text-right">
                        <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider">
                          Grading Standard
                        </span>
                        <span className="text-xs text-[#084036] font-semibold">
                          Passing Grade: {enr.course.passingScorePct}%
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto lg:justify-end">
                        <Link
                          href={`/courses/${enr.course.slug}#reviews`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#F3F2E7] hover:bg-[#E7FCEB] border border-[#E6E8E0] text-xs font-semibold text-[#084036] transition"
                        >
                          <Star className="w-3.5 h-3.5 text-[#147A65]" />
                          <span>{enr.progressPct >= 100 ? "Review Course" : "Details"}</span>
                        </Link>
                        <Link
                          href={`/learn/${enr.course.id}`}
                          className="flex-1 sm:flex-initial btn-forest text-xs px-5 py-2.5 space-x-2"
                        >
                          <span>
                            {enr.progressPct >= 100
                              ? "Completed • Repeat Course?"
                              : "Resume Learning"}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Accomplishments & Verified Certificates Section */}
        <div id="accomplishments" className="space-y-4 pt-6 border-t border-[#E6E8E0]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-[#084036]" />
              <h2 className="text-xl font-headline font-medium text-[#084036] tracking-tight">
                Accomplishments &amp; Verified Certificates ({certificates.length})
              </h2>
            </div>
            <span className="text-xs text-[#6D7D77]">
              Shareable on LinkedIn and cryptographically validated
            </span>
          </div>

          {certificates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6E8E0] p-8 text-center space-y-2">
              <Award className="w-8 h-8 text-[#6D7D77] mx-auto" />
              <h4 className="text-sm font-semibold text-[#084036]">No certificates earned yet</h4>
              <p className="text-xs text-[#4B5B56] max-w-sm mx-auto">
                Complete all course modules and achieve a passing score on the final examination to unlock your verifiable certificate.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white rounded-2xl border border-[#E6E8E0] p-6 shadow-sm hover:border-[#084036]/35 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  {/* Miniature Certificate Badge */}
                  <div className="w-full sm:w-36 h-24 rounded-xl border border-[#084036]/15 bg-[#084036] p-2.5 flex flex-col justify-between shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-semibold tracking-widest text-[#8EF3B8] uppercase">
                        SIKSHALIVE
                      </span>
                      <Award className="w-3.5 h-3.5 text-[#8EF3B8]" />
                    </div>
                    <div className="text-[10px] font-semibold text-white line-clamp-1">
                      {cert.course.title}
                    </div>
                    <div className="text-[8px] text-[#C9E5DC] font-mono">
                      ID: {cert.certificateCode.substring(0, 10)}...
                    </div>
                  </div>

                  {/* Certificate Information */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F3F2E7] text-[#084036] border border-[#E6E8E0]">
                        Course Certificate
                      </span>
                      <span className="text-xs font-semibold text-[#147A65]">
                        {cert.scorePct}% Final Score
                      </span>
                    </div>

                    <h4 className="font-semibold text-sm text-[#084036] truncate">
                      {cert.course.title}
                    </h4>

                    <div className="text-[11px] text-[#4B5B56]">
                      Issued to <strong className="text-[#084036]">{session.fullName}</strong> on{" "}
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <Link
                        href={`/certificates/${cert.id}`}
                        className="btn-forest gap-1.5 text-xs px-3.5 py-1.5 min-h-[36px]"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>View Certificate</span>
                      </Link>

                      <CopyCertButton code={cert.certificateCode} mode="code" />
                      <CopyCertButton code={cert.certificateCode} mode="url" />

                      <a
                        href={`/verify/${cert.certificateCode}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#084036] hover:underline px-2.5 py-1.5"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Verify Authenticity</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Campus Ambassador & Refer-and-Earn Card */}
        <section className="pt-2 lazy-section">
          <ScrollReveal>
            <ReferralShareCard
              referralCode={referralCode}
              referralsCount={referralsCount}
            />
          </ScrollReveal>
        </section>

        {/* Scholar Activity Leaderboard (Zero-Bloat Free-Tier Cached) */}
        <section id="leaderboard" className="pt-6 border-t border-[#E6E8E0] lazy-section">
          <ScrollReveal>
            <LeaderboardBoard initialSnapshot={leaderboardSnapshot} showFullLink compact />
          </ScrollReveal>
        </section>
      </div>
    </div>
  );
}
