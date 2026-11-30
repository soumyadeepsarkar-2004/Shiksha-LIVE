/**
 * @module src/app/(student)/courses/page.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Course Catalog & Programs Portal.
 * Redesigned with a luxury dark blue gradient, luminous white/blue glassmorphic cards,
 * and high-contrast educational badges.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import {
  BookOpen,
  Video,
  Users,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Radio,
  Zap,
  GraduationCap,
  Award,
  Layers,
} from "lucide-react";

export default async function CoursesCatalogPage({
  searchParams,
}: {
  searchParams: { mode?: string; batch?: string; q?: string };
}) {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(
    session?.sub,
    searchParams.mode,
    searchParams.batch,
    searchParams.q
  );

  return (
    <div className="flex-1 w-full bg-[#050B1E] text-white selection:bg-[#0056D2] selection:text-white relative min-h-screen">
      {/* Ambient Radial Gradient Mesh */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 -z-10 w-[1000px] h-[450px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(56,189,248,0.2),rgba(0,86,210,0.25),transparent)] blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Catalog Header Banner */}
      <div className="border-b border-white/[0.08] bg-[#07112C]/60 backdrop-blur-xl py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-sky-300">Explore Course Catalog</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-400/20">
                Academic &amp; Live Cohorts
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-2">
                All Courses &amp; Live Programs
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Explore structured cohorts with live interactive masterclasses, Daily Practice Problems (DPP), and verified cryptographic credentials.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="inline-flex p-1 bg-white/[0.04] rounded-full border border-white/10 space-x-1 text-xs self-start md:self-auto backdrop-blur-md">
              <Link
                href="/courses"
                className={`px-4 py-1.5 rounded-full transition font-semibold ${
                  !searchParams.mode
                    ? "bg-gradient-to-r from-sky-400 to-blue-600 text-white font-bold shadow-[0_0_15px_rgba(56,189,248,0.35)]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                All Programs
              </Link>
              <Link
                href="/courses?mode=TEAMS_ONLY"
                className={`px-4 py-1.5 rounded-full transition font-semibold ${
                  searchParams.mode === "TEAMS_ONLY"
                    ? "bg-gradient-to-r from-sky-400 to-blue-600 text-white font-bold shadow-[0_0_15px_rgba(56,189,248,0.35)]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Teams Live Only
              </Link>
              <Link
                href="/courses?mode=RECORDED_AND_LIVE"
                className={`px-4 py-1.5 rounded-full transition font-semibold ${
                  searchParams.mode === "RECORDED_AND_LIVE"
                    ? "bg-gradient-to-r from-sky-400 to-blue-600 text-white font-bold shadow-[0_0_15px_rgba(56,189,248,0.35)]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Recorded + Live
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Courses */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {courses.length === 0 ? (
          /* Clean State: Zero Mock Courses — High-Design Glassmorphic Launchpad */
          <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-sky-400/30 via-white/5 to-transparent shadow-[0_0_40px_rgba(56,189,248,0.15)] max-w-2xl mx-auto my-8">
            <div className="rounded-[23px] bg-[#07112E]/90 backdrop-blur-2xl p-10 sm:p-14 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-400/20 shadow-[0_0_25px_rgba(56,189,248,0.25)] animate-float">
                <GraduationCap className="w-8 h-8 text-sky-400" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-400/20">
                  Curriculum Engine Ready
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  No Cohorts Currently Published
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  The curriculum engine is active and awaiting faculty course publications. Once faculty author cohorts, they will appear dynamically in this catalog.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/courses"
                  className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(56,189,248,0.35)] transition"
                >
                  <span>Reset All Filters</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center space-x-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-slate-200 px-6 py-2.5 rounded-full text-xs font-bold transition"
                >
                  <span>Return Home</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white/[0.03] rounded-2xl border border-white/10 overflow-hidden shadow-sm hover:border-sky-400/50 hover:shadow-[0_0_35px_rgba(56,189,248,0.2)] transition flex flex-col justify-between group"
              >
                <div>
                  {/* Card Top Banner */}
                  <div className="h-40 bg-gradient-to-br from-[#0B1A48] to-[#050C24] p-5 flex flex-col justify-between relative text-white border-b border-white/10">
                    <div className="flex items-center justify-between z-10">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/20">
                        {course.batchTag}
                      </span>
                      {course.deliveryMode === "TEAMS_ONLY" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600/30 text-sky-300 border border-sky-400/30">
                          <Radio className="w-3 h-3 text-sky-400 animate-pulse" />
                          <span>Teams Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-400/30">
                          <Sparkles className="w-3 h-3 text-emerald-400" />
                          <span>Recorded + Live</span>
                        </span>
                      )}
                    </div>

                    <div className="z-10">
                      <h3 className="font-bold text-white text-base line-clamp-2 leading-snug group-hover:text-sky-300 transition-colors">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-sky-400">
                        {course.deliveryMode === "TEAMS_ONLY" ? "Live Interactive Cohort" : "Comprehensive Track"}
                      </span>
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span>Daily DPPs</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="pt-2 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
                      <span>{course.moduleCount} Weeks Structured Track</span>
                      <span className="font-semibold text-slate-200">{course.lessonCount} Items</span>
                    </div>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="p-4 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
                  {course.isEnrolled ? (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                        Enrolled
                      </span>
                      <Link
                        href={`/learn/${course.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300 transition"
                      >
                        <span>Resume Program</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-semibold text-slate-300">Free Enrollment</span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.3)] transition"
                      >
                        <span>Enroll Now</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
