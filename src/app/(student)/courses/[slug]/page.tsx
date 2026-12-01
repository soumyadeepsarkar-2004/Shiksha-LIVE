/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description SikshaLive Academic Course Landing & Syllabus Detail Page in dark midnight sapphire glass design.
 */
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import EnrollButton from "@/components/student/EnrollButton";
import {
  BookOpen,
  FileText,
  CheckCircle2,
  Clock,
  Award,
  ChevronRight,
  GraduationCap,
  PlayCircle,
  Radio,
  Sparkles,
} from "lucide-react";

export default async function CourseDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const session = await getCurrentSession();
  const course = await getCourseBySlug(params.slug, session?.sub);

  if (!course) {
    notFound();
  }

  const totalLessons = course.modules.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  );

  return (
    <div className="flex-1 text-white">
      {/* Deep Midnight Blue Glass Hero Banner */}
      <div className="bg-white/[0.02] backdrop-blur-xl border-b border-white/10 text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Link href="/courses" className="hover:text-sky-300 transition">
                Course Catalog
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-sky-300">
                {course.batchTag}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white truncate max-w-xs">{course.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 border border-sky-400/25 px-3 py-1 rounded-full">
                {course.batchTag} Cohort
              </span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/25">
                {course.deliveryMode === "TEAMS_ONLY" ? "Live Interactive Teams Cohort" : "Comprehensive Hybrid Track"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-sky-100 to-blue-300 bg-clip-text text-transparent">
              {course.title}
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl font-normal">
              {course.description}
            </p>

            {/* Course Metadata */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
              <div className="flex items-center space-x-1.5 font-bold text-sky-300">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Verified Curriculum</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <BookOpen className="w-4 h-4 text-slate-400" />
                <span>{course.modules.length} Modular Syllabus Weeks</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Award className="w-4 h-4 text-slate-400" />
                <span>Passing Grade: {course.passingScorePct}%</span>
              </div>
            </div>

            {/* Verification Strip */}
            <div className="flex items-center space-x-3 pt-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0056D2] to-sky-500 text-white flex items-center justify-center font-bold text-xs ring-2 ring-sky-400/30">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="text-xs">
                <span className="text-slate-400 block">Accredited by:</span>
                <span className="font-bold text-white text-sm">
                  SikshaLive Academic Curriculum Board
                </span>
              </div>
            </div>
          </div>

          {/* Glass Action Card */}
          <div className="bg-white/[0.04] backdrop-blur-xl text-white rounded-3xl border border-white/15 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Enroll in this Cohort</h3>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-400/25">
                {course.pricePaise > 0
                  ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                  : "Free Access"}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Full access to modular lectures, live broadcast sessions, Daily Practice Problems (DPP), lecture notes, and verifiable digital certification upon completion.
            </p>

            <div className="pt-2">
              <EnrollButton
                courseId={course.id}
                courseTitle={course.title}
                pricePaise={course.pricePaise}
                isEnrolled={course.isEnrolled}
                isAuthenticated={!!session}
                progressPct={course.enrollment?.progressPct || 0}
              />
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>Structured self-paced and scheduled live milestones</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-sky-400" />
                <span>Verifiable Certificate upon passing ({course.passingScorePct}% required)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-sky-400" />
                <span>Interactive Live Video &amp; Real-Time Doubt Cell</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                <span>100% Online • Mobile &amp; Desktop Compatible</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Program Highlights Matrix */}
      <div className="border-b border-white/10 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/10 text-center space-y-1">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
              Curriculum Modules
            </span>
            <div className="text-xl font-black text-white">{course.modules.length} Weeks</div>
            <span className="text-[11px] text-slate-400">Structured Progression</span>
          </div>

          <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/10 text-center space-y-1">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
              Learning Units
            </span>
            <div className="text-xl font-black text-white">{totalLessons} Items</div>
            <span className="text-[11px] text-slate-400">Videos, Notes &amp; DPPs</span>
          </div>

          <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/10 text-center space-y-1">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider block">
              Doubt Support
            </span>
            <div className="text-xl font-black text-white">Real-time Cell</div>
            <span className="text-[11px] text-slate-400">Collaborative Q&amp;A</span>
          </div>

          <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/10 text-center space-y-1">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
              Certification
            </span>
            <div className="text-xl font-black text-white">Verifiable</div>
            <span className="text-[11px] text-slate-400">Cryptographic ID</span>
          </div>
        </div>
      </div>

      {/* Outcomes & Syllabus Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Outcome Overview Box */}
            <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.03] space-y-4">
              <h2 className="text-xl font-bold text-white">
                Program Overview &amp; Learning Outcomes
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {course.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200 pt-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Modular week-by-week learning syllabus with prerequisite mastery</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Integrated Daily Practice Problems (DPP) with instantaneous scoring</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Real-time doubt clearing workspace with collaborative feedback</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>Verifiable digital certificate upon meeting passing criteria</span>
                </div>
              </div>
            </div>

            {/* Modular Syllabus Section */}
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Syllabus - Structured Curriculum
                </h2>
                <div className="text-xs text-slate-400 mt-1 flex items-center space-x-3">
                  <span>{course.modules.length} Weeks</span>
                  <span>•</span>
                  <span>{totalLessons} learning items</span>
                  <span>•</span>
                  <span>Passing Score: {course.passingScorePct}%</span>
                </div>
              </div>

              {course.modules.length === 0 ? (
                <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.03] text-center space-y-2">
                  <BookOpen className="w-8 h-8 text-sky-400/60 mx-auto" />
                  <p className="text-xs font-bold text-white">Curriculum in Preparation</p>
                  <p className="text-[11px] text-slate-400">
                    The course syllabus modules and learning materials are currently being scheduled.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {course.modules.map((mod, index) => (
                    <div
                      key={mod.id}
                      className="rounded-3xl border border-white/10 p-5 space-y-3 bg-white/[0.03] backdrop-blur-md"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                            Week {index + 1}
                          </span>
                          <h3 className="font-bold text-base text-white mt-0.5">
                            {mod.title}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">
                          {mod.lessons.length} items
                        </span>
                      </div>

                      {mod.lessons.length > 0 && (
                        <div className="divide-y divide-white/10 pt-2">
                          {mod.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="py-2.5 flex items-center justify-between text-xs text-slate-200"
                            >
                              <div className="flex items-center space-x-2.5">
                                {lesson.type === "VIDEO" ? (
                                  <PlayCircle className="w-4 h-4 text-sky-400" />
                                ) : lesson.type === "TEAMS_SESSION" ? (
                                  <Radio className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <FileText className="w-4 h-4 text-indigo-300" />
                                )}
                                <span className="font-medium">{lesson.title}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-[11px] text-slate-300 bg-white/[0.06] border border-white/10 px-2.5 py-0.5 rounded-full">
                                  {lesson.type.replace("_", " ")}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Platform Accreditation & Policy */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 p-6 space-y-4 bg-white/[0.03] backdrop-blur-md">
              <div className="flex items-center space-x-2 text-sky-400">
                <GraduationCap className="w-5 h-5 text-sky-400" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Academic Accreditation
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-sm text-white">
                  SikshaLive Verified Program
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Upon fulfilling the {course.passingScorePct}% passing score threshold across module quizzes and assessments, you will be awarded an immutable, verifiable certificate of completion.
                </p>
              </div>

              <div className="pt-2 border-t border-white/10 text-xs text-slate-400 space-y-2">
                <div className="flex items-center justify-between">
                  <span>Batch Tag:</span>
                  <strong className="text-white font-mono">{course.batchTag}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Delivery Mode:</span>
                  <strong className="text-white">
                    {course.deliveryMode === "TEAMS_ONLY" ? "Live Teams Cohort" : "Hybrid Recorded + Live"}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Passing Score:</span>
                  <strong className="text-sky-400">{course.passingScorePct}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
