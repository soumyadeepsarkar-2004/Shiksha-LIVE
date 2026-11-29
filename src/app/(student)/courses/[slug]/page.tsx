/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description Course syllabus & overview landing page.
 */
import { notFound } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import EnrollButton from "@/components/student/EnrollButton";
import { BookOpen, Video, Users, FileText, CheckCircle2, Clock, ShieldCheck, Calendar } from "lucide-react";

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
    <div className="flex-1 bg-slate-50">
      {/* Course Header Banner */}
      <div className="bg-[#1E1B4B] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-indigo-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black tracking-wider uppercase px-2.5 py-1 rounded bg-amber-500 text-slate-950">
                {course.batchTag}
              </span>
              {course.deliveryMode === "TEAMS_ONLY" ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-600 text-white">
                  Teams Live Batch
                </span>
              ) : (
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-teal-700 text-white">
                  Recorded + Live
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300">
              <div className="flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>{course.modules.length} Modules ({totalLessons} items)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Pass Score: {course.passingScorePct}%</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Verified Certificate of Completion</span>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div className="bg-slate-900/90 border border-indigo-900/80 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-white">Batch Enrollment</h3>
            <p className="text-xs text-slate-300">
              Free enrollment granted to all registered students. Immediate access to live schedules, notes, and certification.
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
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Curriculum & Syllabus</h2>
              <p className="text-xs text-slate-500 mt-1">
                Explore the structured sequence of interactive live sessions, study materials, and assessments
              </p>
            </div>

            <div className="space-y-4">
              {course.modules.map((mod, modIdx) => (
                <div
                  key={mod.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  <div className="bg-slate-50/80 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Module {modIdx + 1}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-0.5">{mod.title}</h4>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      {mod.lessons.length} {mod.lessons.length === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {mod.lessons.map((lesson) => (
                      <div key={lesson.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50/50 transition">
                        <div className="flex items-center space-x-3">
                          {lesson.type === "VIDEO" ? (
                            <Video className="w-4 h-4 text-teal-600" />
                          ) : lesson.type === "TEAMS_SESSION" ? (
                            <Users className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <FileText className="w-4 h-4 text-amber-600" />
                          )}
                          <span className="text-xs font-medium text-slate-700">{lesson.title}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">
                          {lesson.type.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {course.teamsSchedule && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
                <div className="flex items-center space-x-2 text-indigo-900 font-bold text-sm mb-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span>Microsoft Teams Schedule</span>
                </div>
                <h4 className="font-bold text-xs text-indigo-950">{course.teamsSchedule.sessionTitle}</h4>
                {course.teamsSchedule.notes && (
                  <p className="text-[11px] text-indigo-700 mt-1">{course.teamsSchedule.notes}</p>
                )}
                <p className="text-[10px] text-indigo-500 mt-3 italic">
                  Live meeting links are unlocked upon enrollment.
                </p>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Certification Requirements</h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Complete at least <strong>{course.requiredCompletionPct}%</strong> of all curriculum modules</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Score <strong>{course.passingScorePct}%</strong> or higher on the proctored Final Assessment</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
