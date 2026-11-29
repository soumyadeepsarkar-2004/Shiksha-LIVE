/**
 * @module src/app/page.tsx
 * @description Next-Gen Hybrid Learning Platform Landing Page.
 * Synthesizes Coursera's academic rigor and modular syllabus progression
 * with high-energy live classrooms, Daily Practice Problems (DPP), and 24/7 Doubt Resolution.
 * Highlights the platform's architectural capabilities while cleanly presenting dynamic courses.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import SikshaLogo from "@/components/brand/SikshaLogo";
import {
  Video,
  Users,
  Award,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Star,
  GraduationCap,
  Globe,
  Radio,
  CheckCircle2,
  ChevronRight,
  Zap,
  HelpCircle,
  FileText,
  Flame,
  LayoutDashboard,
  Cpu,
  Layers,
  Activity,
  PlusCircle,
} from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  return (
    <div className="flex-1 flex flex-col bg-white text-[#1F1F1F]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E1E6EB] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <SikshaLogo size="md" subtitle="Live Learning Infrastructure" />

          <nav className="flex items-center space-x-4">
            <Link
              href="/courses"
              className="text-xs font-bold text-[#5E5E5E] hover:text-[#0056D2] transition px-3 py-1.5"
            >
              Explore Catalog
            </Link>

            {session ? (
              <div className="flex items-center space-x-3">
                {session.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center text-xs font-bold bg-[#002766] hover:bg-slate-900 text-white px-4 py-2 rounded-md transition shadow-sm"
                  >
                    Admin Studio
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center text-xs font-bold bg-[#0056D2] hover:bg-[#00419E] text-white px-4 py-2 rounded-md transition shadow-sm"
                  >
                    Go to Dashboard
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-xs font-bold text-[#0056D2] hover:underline px-3 py-2"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center text-xs font-bold bg-[#0056D2] hover:bg-[#00419E] text-white px-4 py-2 rounded-md shadow-sm transition"
                >
                  Join for Free
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#FFFFFF] border-b border-[#E1E6EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-[#0056D2] bg-[#EBF3FF] px-3.5 py-1.5 rounded-full border border-[#0056D2]/20">
              <Sparkles className="w-3.5 h-3.5 text-[#0056D2]" />
              <span>Next-Gen Hybrid Learning Infrastructure</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#1F1F1F] tracking-tight leading-tight">
              Learn Without <br className="hidden sm:inline" />
              <span className="text-[#0056D2]">Limits.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5E5E5E] max-w-xl font-normal leading-relaxed">
              A high-performance learning ecosystem engineered for excellence. Delivering structured week-by-week curriculum progression, low-latency live interactive classrooms, automated Daily Practice Problems (DPP), real-time doubt clearing, and verified digital credentials.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center space-x-2 bg-[#0056D2] hover:bg-[#00419E] text-white px-6 py-3.5 rounded-md font-bold text-sm shadow-md transition"
              >
                <span>Join for Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/courses"
                className="inline-flex items-center space-x-2 border border-[#0056D2] text-[#0056D2] hover:bg-[#EBF3FF] px-6 py-3.5 rounded-md font-bold text-sm transition"
              >
                <span>Browse Platform Catalog</span>
              </Link>

              {session?.role === "ADMIN" && (
                <Link
                  href="/admin/courses/new"
                  className="inline-flex items-center space-x-2 bg-[#002766] hover:bg-slate-900 text-white px-5 py-3.5 rounded-md font-bold text-sm transition shadow-sm"
                >
                  <PlusCircle className="w-4 h-4 text-blue-300" />
                  <span>Author New Course</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Visual Platform Architecture Showcase Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border-2 border-[#0056D2] bg-[#F8F9FF] p-6 shadow-xl space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0056D2] bg-blue-100/70 px-2.5 py-0.5 rounded-full">
                  <Activity className="w-3.5 h-3.5 text-[#0056D2]" />
                  <span>Live Platform Engine</span>
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  100% Operational
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-lg text-[#1F1F1F]">
                  Integrated Classroom &amp; Studio Engine
                </h3>
                <p className="text-xs text-[#5E5E5E] leading-relaxed">
                  Real-time interactive environment with synchronized workspace features:
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 bg-white rounded-lg border border-[#E1E6EB] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <Radio className="w-4 h-4 text-[#0056D2]" />
                    <span className="font-semibold text-slate-800">Ultra-Low Latency Video</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#0056D2] bg-blue-50 px-2 py-0.5 rounded font-bold">
                    WebRTC &amp; Teams
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E1E6EB] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <HelpCircle className="w-4 h-4 text-purple-600" />
                    <span className="font-semibold text-slate-800">Interactive Doubt Cell</span>
                  </div>
                  <span className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-bold">
                    Real-time Sync
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E1E6EB] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <Zap className="w-4 h-4 text-[#0056D2]" />
                    <span className="font-semibold text-slate-800">Daily Practice Problems</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#0056D2] bg-blue-50 px-2 py-0.5 rounded font-bold">
                    Automated CBT
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E1E6EB] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                    <span className="font-semibold text-slate-800">Verifiable Certificates</span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                    Cryptographic
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E1E6EB] flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Modular Curriculum Architect</span>
                <Link
                  href="/admin"
                  className="font-bold text-[#0056D2] hover:underline flex items-center gap-1"
                >
                  <span>Open Admin Studio</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Architectural Pillars */}
      <section className="bg-white border-b border-[#E1E6EB] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-[#1F1F1F] tracking-tight">
              Built for Academic Rigor &amp; Live Engagement
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5E5E]">
              Every tool required to curate, broadcast, practice, and certify at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] space-y-3 hover:border-[#0056D2]/50 transition">
              <div className="w-11 h-11 rounded-lg bg-[#EBF3FF] text-[#0056D2] flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[#0056D2]" />
              </div>
              <h3 className="font-bold text-base text-[#1F1F1F]">Modular Syllabus Tracks</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Structured week-by-week curriculum progression with milestone gates, prerequisite unlocks, and verified digital certificates.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] space-y-3 hover:border-red-200 transition">
              <div className="w-11 h-11 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <Video className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="font-bold text-base text-[#1F1F1F]">Live Cohorts &amp; Masterclasses</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Integrated live streaming classes and Microsoft Teams sessions with low-bandwidth audio mode, attendance tracking, and instant replay.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] space-y-3 hover:border-[#0056D2]/50 transition">
              <div className="w-11 h-11 rounded-lg bg-[#EBF3FF] text-[#0056D2] flex items-center justify-center">
                <Zap className="w-6 h-6 text-[#0056D2]" />
              </div>
              <h3 className="font-bold text-base text-[#1F1F1F]">Daily Practice Problems (DPP)</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Automated post-lecture problem sets with instant grading, formula sheets, detailed solutions, and downloadable study materials.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] space-y-3 hover:border-purple-200 transition">
              <div className="w-11 h-11 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-bold text-base text-[#1F1F1F]">24/7 Dedicated Doubt Cell</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Collaborative doubt resolution engine where learners post timestamped questions and receive verified faculty solutions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Standards Bar */}
      <section className="bg-[#F5F7FA] border-b border-[#E1E6EB] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-[#5E5E5E]">
            Enterprise Platform Capabilities
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 text-slate-600 font-bold text-xs sm:text-sm">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0056D2]" />
              <span>Strict Role-Based Access</span>
            </span>
            <span className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#0056D2]" />
              <span>Cryptographic Credential Verification</span>
            </span>
            <span className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#0056D2]" />
              <span>Modular Curriculum Studio</span>
            </span>
            <span className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#0056D2]" />
              <span>Real-Time Attendance &amp; Analytics</span>
            </span>
          </div>
        </div>
      </section>

      {/* Dynamic Courses Catalog Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
              Featured Courses &amp; Programs
            </h2>
            <p className="text-xs text-[#5E5E5E] mt-1">
              Active cohorts and programs published directly from the Admin Studio.
            </p>
          </div>

          <Link
            href="/courses"
            className="text-xs font-bold text-[#0056D2] hover:underline flex items-center gap-1"
          >
            <span>View all courses</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          /* Clean State: Zero Mock Courses */
          <div className="rounded-xl border border-[#E1E6EB] bg-[#F8F9FF] p-10 sm:p-14 text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-blue-100 text-[#0056D2] flex items-center justify-center mx-auto">
              <BookOpen className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-[#1F1F1F]">
                Course Catalog Ready for Publishing
              </h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                The learning engine is fully operational. Educators and administrators can author new courses, schedule live cohort sessions, and publish syllabi via the Admin Studio.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/admin/courses/new"
                className="inline-flex items-center space-x-2 bg-[#0056D2] hover:bg-[#00419E] text-white px-5 py-2.5 rounded-md text-xs font-bold shadow-sm transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create First Course</span>
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center space-x-2 bg-[#002766] hover:bg-slate-900 text-white px-5 py-2.5 rounded-md text-xs font-bold transition"
              >
                <LayoutDashboard className="w-4 h-4 text-blue-300" />
                <span>Open Admin Studio</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-lg border border-[#E1E6EB] overflow-hidden shadow-sm hover:shadow-md hover:border-[#0056D2]/60 transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-36 bg-[#002766] p-4 flex flex-col justify-between text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 self-start">
                      {course.batchTag}
                    </span>
                    <h3 className="font-bold text-white text-base line-clamp-2">
                      {course.title}
                    </h3>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#0056D2]">
                        {course.deliveryMode === "TEAMS_ONLY" ? "Live Cohort" : "Comprehensive Track"}
                      </span>
                      <span className="text-[10px] font-bold text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded border border-[#0056D2]/30">
                        {course.moduleCount} Modules
                      </span>
                    </div>
                    <p className="text-xs text-[#5E5E5E] line-clamp-2">
                      {course.description}
                    </p>
                    <div className="flex items-center space-x-1.5 text-xs text-[#5E5E5E]">
                      <span>{course.lessonCount} Learning Items</span>
                      <span>•</span>
                      <span>Passing Score: {course.passingScorePct}%</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#F5F7FA] border-t border-[#E1E6EB] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F1F1F]">Free Enrollment</span>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-[#0056D2] hover:bg-[#00419E] text-white px-3.5 py-1.5 rounded-md transition shadow-sm"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer matching Stitch Brand Tokens */}
      <footer className="bg-[#070235] text-white border-t border-indigo-950 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <SikshaLogo variant="dark" size="md" subtitle="Certified Learning Infrastructure" />
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link href="/courses" className="hover:text-white transition">Course Catalog</Link>
            <Link href="/login" className="hover:text-white transition">Student Portal</Link>
            <Link href="/admin" className="hover:text-white transition">Admin Studio</Link>
            <span>•</span>
            <span>&copy; {new Date().getFullYear()} SikshaLive Academy. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
