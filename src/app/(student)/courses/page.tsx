/**
 * @module src/app/(student)/courses/page.tsx
 * @description Filterable course & batch catalog with Stitch high-fidelity styling.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { BookOpen, CheckCircle2, Video, Users, ArrowRight, Sparkles, Clock, ShieldCheck } from "lucide-react";

export default async function CoursesCatalogPage({
  searchParams,
}: {
  searchParams: { mode?: string; batch?: string };
}) {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub, searchParams.mode, searchParams.batch);

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
      {/* Header & Filter Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-slate-200/80 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-1 rounded-full bg-[#EFF4FF] text-[#4B41E1] font-bold text-xs uppercase tracking-wider">
              Official SikshaLive Curriculum
            </span>
          </div>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-[#070235] tracking-tight">
            Batch Catalog & Live Programs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Choose from interactive live Microsoft Teams cohorts or structured self-paced masterclasses.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="inline-flex p-1.5 bg-slate-100 rounded-2xl space-x-1 text-xs font-semibold self-start md:self-auto border border-slate-200/70">
          <Link
            href="/courses"
            className={`px-4 py-2 rounded-xl transition ${
              !searchParams.mode
                ? "bg-white text-[#070235] font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Batches
          </Link>
          <Link
            href="/courses?mode=TEAMS_ONLY"
            className={`px-4 py-2 rounded-xl transition ${
              searchParams.mode === "TEAMS_ONLY"
                ? "bg-[#4B41E1] text-white font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Teams Live Only
          </Link>
          <Link
            href="/courses?mode=RECORDED_AND_LIVE"
            className={`px-4 py-2 rounded-xl transition ${
              searchParams.mode === "RECORDED_AND_LIVE"
                ? "bg-teal-700 text-white font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Recorded + Live
          </Link>
        </div>
      </div>

      {/* Grid of Courses */}
      {courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Batches Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No published courses match your current filter selection. Try selecting &quot;All Batches&quot;.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 bg-[#4B41E1] text-white text-xs font-bold px-4 py-2 rounded-xl"
          >
            <span>Reset Filters</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                {/* Course Banner Header */}
                <div className="h-44 bg-gradient-to-br from-[#070235] via-[#1E1B4B] to-indigo-900 p-5 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between z-10">
                    <span className="text-[11px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                      {course.batchTag}
                    </span>
                    {course.deliveryMode === "TEAMS_ONLY" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-[#4B41E1] text-white shadow-sm">
                        <Video className="w-3 h-3" />
                        <span>Teams Live</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-teal-600 text-white shadow-sm">
                        <Sparkles className="w-3 h-3" />
                        <span>Recorded + Live</span>
                      </span>
                    )}
                  </div>

                  <div className="z-10">
                    <h3 className="font-headline font-bold text-white text-lg line-clamp-2 leading-snug group-hover:text-amber-200 transition-colors">
                      {course.title}
                    </h3>
                  </div>

                  <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full pointer-events-none" />
                </div>

                {/* Course Body */}
                <div className="p-6 space-y-4">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                    <span className="flex items-center gap-1.5 font-medium">
                      <BookOpen className="w-3.5 h-3.5 text-[#4B41E1]" />
                      <span>{course.moduleCount} Modules</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <Users className="w-3.5 h-3.5 text-amber-600" />
                      <span>{course.lessonCount} Lessons</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Card Footer */}
              <div className="p-5 bg-[#F8F9FF] border-t border-slate-100 flex items-center justify-between">
                {course.isEnrolled ? (
                  <div className="flex items-center justify-between w-full">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Enrolled</span>
                    </span>
                    <Link
                      href={`/learn/${course.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold bg-[#070235] hover:bg-[#1E1B4B] text-white px-4 py-2 rounded-xl transition shadow-sm"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-900">Open Access</span>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#4B41E1] hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition shadow-sm"
                    >
                      <span>Batch Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
