/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Course Landing & Syllabus Detail Page.
 * Dynamic syllabus progression, lecture structure, live Teams status, and verified certification.
 * 100% dynamic rendering from database without hardcoded mock data.
 */
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import EnrollButton from "@/components/student/EnrollButton";
import {
  BookOpen,
  Video,
  FileText,
  CheckCircle2,
  Clock,
  Award,
  ChevronRight,
  GraduationCap,
  PlayCircle,
  HelpCircle,
  Zap,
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
    <div className="flex-1 bg-white text-[#1F1F1F]">
      {/* Deep Midnight Blue Hero Banner */}
      <div className="bg-[#002766] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <Link href="/courses" className="hover:underline">
                Course Catalog
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-blue-300">
                {course.batchTag}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white truncate max-w-xs">{course.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-white/10 px-2.5 py-1 rounded">
                {course.batchTag} Cohort
              </span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-400/30">
                {course.deliveryMode === "TEAMS_ONLY" ? "Live Interactive Teams Cohort" : "Comprehensive Hybrid Track"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-200 text-sm leading-relaxed max-w-2xl font-normal">
              {course.description}
            </p>

            {/* Course Metadata */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-200">
              <div className="flex items-center space-x-1.5 font-bold text-blue-200">
                <Sparkles className="w-4 h-4 text-blue-300" />
                <span>Verified Curriculum</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <BookOpen className="w-4 h-4 text-slate-300" />
                <span>{course.modules.length} Modular Syllabus Weeks</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Award className="w-4 h-4 text-slate-300" />
                <span>Passing Grade: {course.passingScorePct}%</span>
              </div>
            </div>

            {/* Verification Strip */}
            <div className="flex items-center space-x-3 pt-3">
              <div className="w-10 h-10 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-xs ring-2 ring-white/30">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="text-xs">
                <span className="text-slate-300 block">Accredited by:</span>
                <span className="font-bold text-white text-sm">
                  Siksha Live Academic Curriculum Board
                </span>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div className="bg-white text-[#1F1F1F] rounded-xl border border-[#E1E6EB] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Enroll in this Cohort</h3>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                Free Enrollment
              </span>
            </div>

            <p className="text-xs text-[#5E5E5E] leading-relaxed">
              Full access to modular lectures, live broadcast sessions, Daily Practice Problems (DPP), lecture notes, and verifiable digital certification upon completion.
            </p>

            <div className="pt-2">
              <EnrollButton
                courseId={course.id}
                isEnrolled={course.isEnrolled}
                isAuthenticated={!!session}
                progressPct={course.enrollment?.progressPct || 0}
              />
            </div>

            <div className="pt-3 border-t border-[#E1E6EB] space-y-2.5 text-xs text-[#5E5E5E]">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#0056D2]" />
                <span>Structured self-paced and scheduled live milestones</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#0056D2]" />
                <span>Verifiable Certificate upon passing ({course.passingScorePct}% required)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-[#0056D2]" />
                <span>Interactive Live Video &amp; Real-Time Doubt Cell</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2]" />
                <span>100% Online • Mobile &amp; Desktop Compatible</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Program Highlights Matrix */}
      <div className="bg-[#F5F7FA] border-b border-[#E1E6EB] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-[#0056D2] uppercase tracking-wider block">
              Curriculum Modules
            </span>
            <div className="text-xl font-black text-[#1F1F1F]">{course.modules.length} Weeks</div>
            <span className="text-[11px] text-[#5E5E5E]">Structured Progression</span>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-[#0056D2] uppercase tracking-wider block">
              Learning Units
            </span>
            <div className="text-xl font-black text-[#1F1F1F]">{totalLessons} Items</div>
            <span className="text-[11px] text-[#5E5E5E]">Videos, Notes &amp; DPPs</span>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">
              Doubt Support
            </span>
            <div className="text-xl font-black text-[#1F1F1F]">Real-time Cell</div>
            <span className="text-[11px] text-[#5E5E5E]">Collaborative Q&amp;A</span>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
              Certification
            </span>
            <div className="text-xl font-black text-[#1F1F1F]">Verifiable</div>
            <span className="text-[11px] text-[#5E5E5E]">Cryptographic ID</span>
          </div>
        </div>
      </div>

      {/* Outcomes & Syllabus Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Outcome Overview Box */}
            <div className="p-6 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] space-y-4">
              <h2 className="text-xl font-bold text-[#1F1F1F]">
                Program Overview &amp; Learning Outcomes
              </h2>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                {course.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1F1F1F] pt-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Modular week-by-week learning syllabus with prerequisite mastery</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Integrated Daily Practice Problems (DPP) with instantaneous scoring</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Real-time doubt clearing workspace with collaborative feedback</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Verifiable digital certificate upon meeting passing criteria</span>
                </div>
              </div>
            </div>

            {/* Modular Syllabus Section */}
            <div className="space-y-6">
              <div className="border-b border-[#E1E6EB] pb-3">
                <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
                  Syllabus - Structured Curriculum
                </h2>
                <div className="text-xs text-[#5E5E5E] mt-1 flex items-center space-x-3">
                  <span>{course.modules.length} Weeks</span>
                  <span>•</span>
                  <span>{totalLessons} learning items</span>
                  <span>•</span>
                  <span>Passing Score: {course.passingScorePct}%</span>
                </div>
              </div>

              {course.modules.length === 0 ? (
                <div className="p-8 rounded-xl border border-[#E1E6EB] bg-white text-center space-y-2">
                  <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">Curriculum in Preparation</p>
                  <p className="text-[11px] text-slate-500">
                    The course syllabus modules are being scheduled by the instructor in Admin Studio.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {course.modules.map((mod, index) => (
                    <div
                      key={mod.id}
                      className="rounded-xl border border-[#E1E6EB] p-5 space-y-3 bg-white shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                            Week {index + 1}
                          </span>
                          <h3 className="font-bold text-base text-[#1F1F1F] mt-0.5">
                            {mod.title}
                          </h3>
                        </div>
                        <span className="text-xs text-[#5E5E5E] font-medium">
                          {mod.lessons.length} items
                        </span>
                      </div>

                      {mod.lessons.length > 0 && (
                        <div className="divide-y divide-[#E1E6EB] pt-2">
                          {mod.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="py-2.5 flex items-center justify-between text-xs text-[#1F1F1F]"
                            >
                              <div className="flex items-center space-x-2.5">
                                {lesson.type === "VIDEO" ? (
                                  <PlayCircle className="w-4 h-4 text-[#0056D2]" />
                                ) : lesson.type === "TEAMS_SESSION" ? (
                                  <Radio className="w-4 h-4 text-[#0056D2]" />
                                ) : (
                                  <FileText className="w-4 h-4 text-[#0056D2]" />
                                )}
                                <span className="font-medium">{lesson.title}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-[11px] text-[#5E5E5E] bg-slate-100 px-2 py-0.5 rounded">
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
            <div className="rounded-xl border border-[#E1E6EB] p-6 space-y-4 bg-[#F8F9FF]">
              <div className="flex items-center space-x-2 text-[#0056D2]">
                <GraduationCap className="w-5 h-5 text-[#0056D2]" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Academic Accreditation
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-sm text-[#1F1F1F]">
                  Siksha Live Verified Program
                </h4>
                <p className="text-xs text-[#5E5E5E] leading-relaxed">
                  Upon fulfilling the {course.passingScorePct}% passing score threshold across module quizzes and assessments, you will be awarded an immutable, verifiable certificate of completion.
                </p>
              </div>

              <div className="pt-2 border-t border-[#E1E6EB] text-xs text-[#5E5E5E] space-y-2">
                <div className="flex items-center justify-between">
                  <span>Batch Tag:</span>
                  <strong className="text-[#1F1F1F] font-mono">{course.batchTag}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Delivery Mode:</span>
                  <strong className="text-[#1F1F1F]">
                    {course.deliveryMode === "TEAMS_ONLY" ? "Live Teams Cohort" : "Hybrid Recorded + Live"}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Passing Score:</span>
                  <strong className="text-[#0056D2]">{course.passingScorePct}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
