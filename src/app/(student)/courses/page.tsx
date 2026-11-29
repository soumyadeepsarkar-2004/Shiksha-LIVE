/**
 * @module src/app/(student)/courses/page.tsx
 * @description Filterable course catalog showing Delivery Mode, Batch Tags, and enrollment states.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { BookOpen, CheckCircle2, Video, Users, ArrowRight } from "lucide-react";

export default async function CoursesCatalogPage({
  searchParams,
}: {
  searchParams: { mode?: string; batch?: string };
}) {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub, searchParams.mode, searchParams.batch);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Title & Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Course & Batch Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">
            Choose from interactive live Microsoft Teams batches or hybrid recorded lecture series
          </p>
        </div>

        {/* Filter Pills */}
        <div className="inline-flex p-1 bg-slate-200/80 rounded-xl space-x-1 text-xs font-semibold self-start md:self-auto">
          <Link
            href="/courses"
            className={`px-3.5 py-1.5 rounded-lg transition ${
              !searchParams.mode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Batches
          </Link>
          <Link
            href="/courses?mode=TEAMS_ONLY"
            className={`px-3.5 py-1.5 rounded-lg transition ${
              searchParams.mode === "TEAMS_ONLY"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Teams Live Only
          </Link>
          <Link
            href="/courses?mode=RECORDED_AND_LIVE"
            className={`px-3.5 py-1.5 rounded-lg transition ${
              searchParams.mode === "RECORDED_AND_LIVE"
                ? "bg-teal-700 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Recorded + Live
          </Link>
        </div>
      </div>

      {/* Grid of Courses */}
      {courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm font-medium">No published courses found matching your filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
            >
              <div className="h-44 bg-gradient-to-br from-indigo-950 to-slate-900 p-5 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[11px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 shadow-sm">
                    {course.batchTag}
                  </span>
                  {course.deliveryMode === "TEAMS_ONLY" ? (
                    <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-md bg-indigo-600 text-white">
                      Teams Live
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-md bg-teal-700 text-white">
                      Recorded + Live
                    </span>
                  )}
                </div>

                <div className="z-10">
                  <h3 className="font-bold text-white text-lg line-clamp-2 leading-snug">
                    {course.title}
                  </h3>
                </div>

                <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                  {course.description}
                </p>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mb-4">
                  <div className="flex items-center space-x-1.5">
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <span>{course.moduleCount} Modules</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Passing Score: {course.passingScorePct}%</span>
                  </div>
                </div>

                <div className="mt-auto">
                  {course.isEnrolled ? (
                    <Link
                      href={`/learn/${course.id}`}
                      className="w-full text-center block bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition"
                    >
                      Continue Learning ({course.progressPct}%)
                    </Link>
                  ) : (
                    <Link
                      href={`/courses/${course.slug}`}
                      className="w-full text-center block bg-indigo-950 hover:bg-indigo-900 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition"
                    >
                      View Syllabus & Enroll
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
