/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description Course syllabus & overview landing page aligned with Stitch Design System.
 */
import { notFound } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import EnrollButton from "@/components/student/EnrollButton";
import { BookOpen, Video, Users, FileText, CheckCircle2, Clock, ShieldCheck, Calendar, Sparkles } from "lucide-react";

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

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

  return (
    <div className="flex-1 bg-[#F8F9FF]">
      {/* Course Header Banner */}
      <div className="bg-gradient-to-r from-[#070235] via-[#1E1B4B] to-indigo-950 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-indigo-900 shadow-md">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <span className="text-xs font-extrabold tracking-wider uppercase px-3 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                {course.batchTag}
              </span>
              {course.deliveryMode === "TEAMS_ONLY" ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-[#4B41E1] text-white shadow-sm">
                  <Video className="w-3.5 h-3.5" />
                  <span>Teams Live Batch</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-teal-600 text-white shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Recorded + Live</span>
                </span>
              )}
            </div>

            <h1 className="font-headline font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300">
              <div className="flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>{course.modules.length} Modules ({totalLessons} Curriculum Items)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Pass Score: {course.passingScorePct}%</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4B41E1]" />
                <span>Verified Certificate of Completion</span>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-2xl space-y-4 text-white">
            <h3 className="font-headline font-bold text-base">Batch Enrollment</h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              Open cohort access. Direct one-click enrollment into live Microsoft Teams classrooms, downloadable PDF lecture notes, and final exam certification.
            </p>

            <div className="pt-2">
              <EnrollButton
                courseId={course.id}
                isEnrolled={course.isEnrolled}
                isAuthenticated={!!session}
                progressPct={course.enrollment?.progressPct || 0}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Syllabus Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="font-headline font-extrabold text-2xl text-[#070235] tracking-tight">
                Curriculum & Syllabus
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Explore the structured sequence of interactive live sessions, study materials, and assessments.
              </p>
            </div>

            <div className="space-y-4">
              {course.modules.map((mod, index) => (
                <div
                  key={mod.id}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-xl bg-[#EFF4FF] text-[#4B41E1] font-bold text-xs flex items-center justify-center">
                        {index + 1}
                      </span>
                      <h3 className="font-headline font-bold text-base text-[#070235]">
                        {mod.title}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {mod.lessons.length} {mod.lessons.length === 1 ? "Lesson" : "Lessons"}
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {mod.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FF] text-xs font-medium text-slate-700 hover:bg-[#EFF4FF] transition"
                      >
                        <div className="flex items-center gap-2.5">
                          {lesson.type === "TEAMS_SCHEDULE" ? (
                            <Video className="w-4 h-4 text-[#4B41E1]" />
                          ) : lesson.type === "PDF_NOTES" ? (
                            <FileText className="w-4 h-4 text-amber-600" />
                          ) : (
                            <BookOpen className="w-4 h-4 text-emerald-600" />
                          )}
                          <span>{lesson.title}</span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {lesson.type.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Cohort Sidebar Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <h3 className="font-headline font-bold text-base text-[#070235]">Course Features</h3>
              <ul className="space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Interactive Microsoft Teams video classroom integration</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Downloadable high-resolution handwritten PDF lecture notes</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Real-time doubt resolution forum with faculty and peers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Automated anti-cheat timed final assessment arena</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Cryptographically verifiable certificate with public QR code</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
