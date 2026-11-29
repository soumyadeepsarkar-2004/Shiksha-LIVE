/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Course Landing & Syllabus Detail Page.
 * Synthesizes Coursera's academic rigor, university partner credentials, and "What you'll learn" outcomes
 * with Physics Wallah's star faculty showcase, live Microsoft Teams batch deliverables,
 * Daily Practice Problems (DPP) counts, and 24/7 Doubt clearing highlights.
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
  Zap,
  Radio,
  Flame,
  Check,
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
      {/* Deep Blue Hero Banner */}
      <div className="bg-[#002766] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <Link href="/courses" className="hover:underline">
                Course Catalog
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-amber-300">
                {course.batchTag}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white truncate max-w-xs">{course.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-white/10 px-2.5 py-1 rounded">
                IIT Delhi Alumni Academic Board
              </span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-400/30">
                Joint Accredited Cohort
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-200 text-sm leading-relaxed max-w-2xl font-normal">
              {course.description}
            </p>

            {/* Ratings & Metadata */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-200">
              <div className="flex items-center space-x-1 font-bold text-amber-300">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>4.95</span>
                <span className="text-slate-300 font-normal">(48,200+ ratings)</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4 text-slate-300" />
                <span>3,842 Already Enrolled</span>
              </div>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <Globe className="w-4 h-4 text-slate-300" />
                <span>English &amp; Hinglish Live Streams</span>
              </div>
            </div>

            {/* Faculty Strip */}
            <div className="flex items-center space-x-3 pt-3">
              <div className="w-11 h-11 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-sm ring-2 ring-white/30">
                AS
              </div>
              <div className="text-xs">
                <span className="text-slate-300 block">Lead Faculty:</span>
                <span className="font-bold text-white text-sm">
                  Er. Alok Sir • Ex-IIT Delhi Physics Faculty Lead
                </span>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div className="bg-white text-[#1F1F1F] rounded-lg border border-[#E1E6EB] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Enroll in this Cohort</h3>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                100% Free Access
              </span>
            </div>

            <p className="text-xs text-[#5E5E5E] leading-relaxed">
              Includes full access to structured video modules, Microsoft Teams live cohort sessions, Daily Practice Problems (DPP), Kota handwritten lecture notes, and verified certification.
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
                <span>Approx. {course.modules.length * 4} hours to complete</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#0056D2]" />
                <span>Verifiable Certificate upon passing exam</span>
              </div>
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-[#0056D2]" />
                <span>Microsoft Teams Live Broadcasts Included</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2]" />
                <span>100% Online • Self-Paced &amp; Live Timetables</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Physics Wallah Batch Highlights Grid */}
      <div className="bg-[#F5F7FA] border-b border-[#E1E6EB] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 bg-white rounded-lg border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-[#0056D2] uppercase tracking-wider block">
              Live Classes
            </span>
            <div className="text-lg font-black text-[#1F1F1F]">250+ Hours</div>
            <span className="text-[11px] text-[#5E5E5E]">on Microsoft Teams</span>
          </div>

          <div className="p-3.5 bg-white rounded-lg border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block">
              DPP Problem Sets
            </span>
            <div className="text-lg font-black text-[#1F1F1F]">120+ DPPs</div>
            <span className="text-[11px] text-[#5E5E5E]">with Video Solutions</span>
          </div>

          <div className="p-3.5 bg-white rounded-lg border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">
              Doubt Clearing
            </span>
            <div className="text-lg font-black text-[#1F1F1F]">24/7 Dedicated Cell</div>
            <span className="text-[11px] text-[#5E5E5E]">Direct Faculty Help</span>
          </div>

          <div className="p-3.5 bg-white rounded-lg border border-[#E1E6EB] shadow-xs text-center space-y-1">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
              Test Series
            </span>
            <div className="text-lg font-black text-[#1F1F1F]">All-India CBT</div>
            <span className="text-[11px] text-[#5E5E5E]">Simulated AIR &amp; Rank</span>
          </div>
        </div>
      </div>

      {/* Outcomes & Syllabus Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* "What You'll Learn" Outcome Box */}
            <div className="p-6 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-4">
              <h2 className="text-xl font-bold text-[#1F1F1F]">
                What you will master in this program
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1F1F1F]">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>
                    Master foundational to advanced rotational kinematics, torque equilibrium, and angular momentum
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>
                    Solve daily high-yield competitive DPP practice sheets with instantaneous feedback
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>
                    Engage directly in real-time interactive lectures conducted on Microsoft Teams
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5" />
                  <span>
                    Clear proctored All-India CBT examinations and claim cryptographic university certificates
                  </span>
                </div>
              </div>

              {/* Skills Gained Tags */}
              <div className="pt-3 border-t border-[#E1E6EB]">
                <span className="text-xs font-bold text-[#5E5E5E] block mb-2">
                  Skills you will gain:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Rotational Dynamics",
                    "Moment of Inertia",
                    "Pure Rolling on Inclines",
                    "Instantaneous Center (ICOR)",
                    "CBT Exam Technique",
                    "IIT JEE Advanced Problem Solving",
                  ].map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-bold text-[#0056D2] bg-white border border-[#0056D2]/30 px-3 py-1 rounded-full shadow-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Coursera Structured Syllabus Section */}
            <div className="space-y-6">
              <div className="border-b border-[#E1E6EB] pb-3">
                <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
                  Syllabus - What you will learn week by week
                </h2>
                <div className="text-xs text-[#5E5E5E] mt-1 flex items-center space-x-3">
                  <span>{course.modules.length} Weeks Structured Track</span>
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
                        {mod.lessons.length} items • Includes DPP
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
                              <Radio className="w-4 h-4 text-[#0056D2]" />
                            ) : (
                              <FileText className="w-4 h-4 text-amber-600" />
                            )}
                            <span className="font-medium">{lesson.title}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-bold text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded">
                              + DPP &amp; Notes
                            </span>
                            <span className="text-[11px] text-[#5E5E5E]">
                              {lesson.type.replace("_", " ")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Star Faculty Profile */}
          <div className="space-y-6">
            <div className="rounded-lg border border-[#E1E6EB] p-6 space-y-4 bg-[#F5F7FA]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                  Star Faculty Profile
                </span>
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>4.95 Rating</span>
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-14 h-14 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-base shadow-sm">
                  AS
                </div>
                <div>
                  <h4 className="font-bold text-base text-[#1F1F1F]">Er. Alok Sir</h4>
                  <p className="text-xs text-[#0056D2] font-semibold">Ex-IIT Delhi • Faculty Lead</p>
                  <p className="text-[11px] text-slate-500">14+ Years Experience • 48,200+ Mentored</p>
                </div>
              </div>

              <blockquote className="text-xs text-[#5E5E5E] italic border-l-2 border-[#0056D2] pl-3 py-1">
                &ldquo;Physics isn&apos;t about memorizing complicated formulas. When you understand the fundamental law of nature, every competitive problem falls into place effortlessly.&rdquo;
              </blockquote>

              <div className="pt-2 border-t border-[#E1E6EB] text-xs text-[#5E5E5E] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span>AIR 1 to 100 Mentored:</span>
                  <strong className="text-[#1F1F1F]">18 Students</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Interactive Doubt Sessions:</span>
                  <strong className="text-[#1F1F1F]">Weekly on Teams</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
