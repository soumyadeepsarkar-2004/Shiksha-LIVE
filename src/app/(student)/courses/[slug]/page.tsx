/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description Coursera-style Course Overview, Syllabus Breakdown & Enrollment Landing Page.
 */
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import EnrollButton from "@/components/student/EnrollButton";
import {
  BookOpen,
  Video,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Star,
  Globe,
  Award,
  ChevronRight,
  GraduationCap,
  PlayCircle,
  HelpCircle,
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

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

  return (
    <div className="flex-1 bg-white text-[#1F1F1F]">
      {/* Coursera Deep Blue Hero Banner */}
      <div className="bg-[#002766] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <Link href="/courses" className="hover:underline">Browse</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold">{course.batchTag}</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white truncate max-w-xs">{course.title}</span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-white/10 px-2.5 py-1 rounded">
                Offered by SikshaLive Academic Faculty
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-200 text-sm leading-relaxed max-w-2xl">
              {course.description}
            </p>

            {/* Ratings & Metadata */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-200">
              <div className="flex items-center space-x-1 font-bold text-amber-300">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>4.9</span>
                <span className="text-slate-300 font-normal">(2,842 ratings)</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4 text-slate-300" />
                <span>3,842 Already Enrolled</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Globe className="w-4 h-4 text-slate-300" />
                <span>English / Hindi (Subtitles Available)</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-3">
              <div className="w-10 h-10 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-xs ring-2 ring-white/30">
                AS
              </div>
              <div className="text-xs">
                <span className="text-slate-300 block">Instructor:</span>
                <span className="font-bold text-white">Er. Alok Sir • Ex-IIT Delhi Physics Faculty</span>
              </div>
            </div>
          </div>

          {/* Action Box */}
          <div className="bg-white text-[#1F1F1F] rounded-lg border border-[#E1E6EB] p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-lg">Enroll in this Course</h3>
            <p className="text-xs text-[#5E5E5E] leading-relaxed">
              Includes full access to structured video lessons, Microsoft Teams live sessions, downloadable PDF notes, and verifiable certificate upon completion.
            </p>

            <div className="pt-2">
              <EnrollButton
                courseId={course.id}
                isEnrolled={course.isEnrolled}
                isAuthenticated={!!session}
                progressPct={course.enrollment?.progressPct || 0}
              />
            </div>

            <div className="pt-3 border-t border-[#E1E6EB] space-y-2 text-xs text-[#5E5E5E]">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#0056D2]" />
                <span>Approx. {course.modules.length * 5} hours to complete</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#0056D2]" />
                <span>Shareable Certificate upon passing exam</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2]" />
                <span>100% Online • Self-Paced &amp; Live Schedules</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* "What You'll Learn" Outcome Box */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="p-6 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-4">
              <h2 className="text-xl font-bold text-[#1F1F1F]">What you&apos;ll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1F1F1F]">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Master core mathematical derivations and advanced problem solving techniques</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Engage in real-time interactive lectures conducted on Microsoft Teams</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Download and annotate high-resolution handwritten PDF lecture notes</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>Clear timed proctored examinations and earn cryptographic credentials</span>
                </div>
              </div>
            </div>

            {/* Coursera Syllabus Section */}
            <div className="space-y-6">
              <div className="border-b border-[#E1E6EB] pb-3">
                <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
                  Syllabus - What you will learn from this course
                </h2>
                <div className="text-xs text-[#5E5E5E] mt-1 flex items-center space-x-3">
                  <span>{course.modules.length} Weeks</span>
                  <span>•</span>
                  <span>{totalLessons} learning items</span>
                  <span>•</span>
                  <span>Passing Score: {course.passingScorePct}%</span>
                </div>
              </div>

              <div className="space-y-4">
                {course.modules.map((mod, index) => (
                  <div
                    key={mod.id}
                    className="rounded-lg border border-[#E1E6EB] p-5 space-y-3 bg-white shadow-sm"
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
                              <Video className="w-4 h-4 text-[#0056D2]" />
                            ) : (
                              <FileText className="w-4 h-4 text-amber-600" />
                            )}
                            <span className="font-medium">{lesson.title}</span>
                          </div>
                          <span className="text-[11px] text-[#5E5E5E]">
                            {lesson.type.replace("_", " ")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Coursera Details */}
          <div className="space-y-6">
            <div className="rounded-lg border border-[#E1E6EB] p-6 space-y-4 bg-[#F5F7FA]">
              <h3 className="font-bold text-base text-[#1F1F1F]">About the Instructor</h3>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-sm">
                  AS
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1F1F1F]">Er. Alok Sir</h4>
                  <p className="text-xs text-[#5E5E5E]">Head of Academic Faculty, Ex-IIT Delhi</p>
                </div>
              </div>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Senior educator with 14+ years of coaching experience, mentoring top rankers in National Entrance Examinations through rigorous conceptual foundations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
