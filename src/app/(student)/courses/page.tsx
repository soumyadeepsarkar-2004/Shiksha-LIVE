/**
 * @module src/app/(student)/courses/page.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Course Catalog & Programs Portal.
 * Clean, production-ready catalog displaying published cohorts dynamically.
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
  PlusCircle,
  LayoutDashboard,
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
    <div className="flex-1 w-full bg-[#F5F7FA]">
      {/* Catalog Header */}
      <div className="bg-white border-b border-[#E1E6EB] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-[#5E5E5E]">
            <Link href="/" className="hover:underline">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-[#1F1F1F]">Explore Course Catalog</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1F1F1F] tracking-tight">
                All Courses &amp; Live Programs
              </h1>
              <p className="text-xs sm:text-sm text-[#5E5E5E] mt-1">
                Explore structured cohorts with live interactive masterclasses, Daily Practice Problems (DPP), and verified credentials.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="inline-flex p-1 bg-[#F5F7FA] rounded-md border border-[#E1E6EB] space-x-1 text-xs self-start md:self-auto">
              <Link
                href="/courses"
                className={`px-3.5 py-1.5 rounded transition ${
                  !searchParams.mode
                    ? "bg-[#0056D2] text-white font-bold shadow-sm"
                    : "text-[#5E5E5E] hover:text-[#1F1F1F]"
                }`}
              >
                All Programs
              </Link>
              <Link
                href="/courses?mode=TEAMS_ONLY"
                className={`px-3.5 py-1.5 rounded transition ${
                  searchParams.mode === "TEAMS_ONLY"
                    ? "bg-[#0056D2] text-white font-bold shadow-sm"
                    : "text-[#5E5E5E] hover:text-[#1F1F1F]"
                }`}
              >
                Teams Live Only
              </Link>
              <Link
                href="/courses?mode=RECORDED_AND_LIVE"
                className={`px-3.5 py-1.5 rounded transition ${
                  searchParams.mode === "RECORDED_AND_LIVE"
                    ? "bg-[#0056D2] text-white font-bold shadow-sm"
                    : "text-[#5E5E5E] hover:text-[#1F1F1F]"
                }`}
              >
                Recorded + Live
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Courses */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {courses.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E1E6EB] p-12 sm:p-16 text-center space-y-4 max-w-xl mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-full bg-blue-50 text-[#0056D2] flex items-center justify-center mx-auto">
              <BookOpen className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#1F1F1F]">No Published Courses Found</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                The platform catalog is ready. As soon as faculty or administrators publish cohorts from the Admin Studio, they will appear here.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              {session?.role === "ADMIN" ? (
                <Link
                  href="/admin/courses/new"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#0056D2] hover:bg-[#00419E] text-white rounded-md text-xs font-bold transition shadow-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Course in Admin Studio</span>
                </Link>
              ) : (
                <Link
                  href="/courses"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-md text-xs font-semibold transition"
                >
                  <span>Reset Filters</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-lg border border-[#E1E6EB] overflow-hidden shadow-sm hover:shadow-md hover:border-[#0056D2]/60 transition flex flex-col justify-between group"
              >
                <div>
                  {/* Card Top Banner */}
                  <div className="h-40 bg-[#002766] p-4 flex flex-col justify-between relative text-white">
                    <div className="flex items-center justify-between z-10">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 backdrop-blur-md">
                        {course.batchTag}
                      </span>
                      {course.deliveryMode === "TEAMS_ONLY" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#0056D2] text-white">
                          <Radio className="w-3 h-3 text-white" />
                          <span>Teams Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-teal-600 text-white">
                          <Sparkles className="w-3 h-3" />
                          <span>Recorded + Live</span>
                        </span>
                      )}
                    </div>

                    <div className="z-10">
                      <h3 className="font-bold text-white text-base line-clamp-2 leading-snug group-hover:text-blue-200 transition-colors">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#0056D2]">
                        {course.deliveryMode === "TEAMS_ONLY" ? "Live Cohort" : "Comprehensive Track"}
                      </span>
                      <span className="text-[10px] font-bold text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded border border-[#0056D2]/30 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#0056D2]" />
                        <span>Daily DPPs</span>
                      </span>
                    </div>

                    <p className="text-xs text-[#5E5E5E] line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="pt-2 border-t border-[#E1E6EB] text-xs text-[#5E5E5E] flex items-center justify-between">
                      <span>{course.moduleCount} Weeks Structured Track</span>
                      <span>{course.lessonCount} Items</span>
                    </div>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="p-4 bg-[#F5F7FA] border-t border-[#E1E6EB] flex items-center justify-between">
                  {course.isEnrolled ? (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded">
                        Enrolled
                      </span>
                      <Link
                        href={`/learn/${course.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0056D2] hover:underline"
                      >
                        <span>Resume Program</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-[#1F1F1F]">Free Enrollment</span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-[#0056D2] hover:bg-[#00419E] text-white px-3.5 py-1.5 rounded-md shadow-sm transition"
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
