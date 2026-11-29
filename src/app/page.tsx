/**
 * @module src/app/page.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Homepage.
 * Blends Coursera's academic prestige, university partnerships, and structured modular progression
 * with Physics Wallah's live Microsoft Teams masterclasses, Daily Practice Problems (DPP),
 * and 24/7 dedicated Doubt clearing cell.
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
} from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  return (
    <div className="flex-1 flex flex-col bg-white text-[#1F1F1F]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E1E6EB] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <SikshaLogo size="md" subtitle="Academic & Live Cohorts" />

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
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-[#0056D2] bg-[#EBF3FF] px-3 py-1.5 rounded-full border border-[#0056D2]/20">
              <Sparkles className="w-3.5 h-3.5 text-[#0056D2]" />
              <span>Coursera Academic Rigor + Physics Wallah Live Masterclasses</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#1F1F1F] tracking-tight leading-tight">
              Learn Without <br className="hidden sm:inline" />
              <span className="text-[#0056D2]">Limits.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5E5E5E] max-w-xl font-normal leading-relaxed">
              Master national competitive exams and university curricula with structured week-by-week syllabus progression, live Microsoft Teams classrooms, Daily Practice Problems (DPP), and verified cryptographic certificates.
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
                <span>Explore All Courses</span>
              </Link>
            </div>
          </div>

          {/* Right Visual Feature Card */}
          <div className="lg:col-span-5">
            <div className="rounded-lg border-2 border-[#0056D2] bg-[#F5F7FA] p-6 shadow-md space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700 bg-red-100 px-2.5 py-0.5 rounded">
                  <Radio className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                  <span>LIVE ON TEAMS • 3,842 IN CLASS</span>
                </span>
                <span className="text-xs font-bold text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded">
                  LAKSHYA 2026
                </span>
              </div>

              <h3 className="font-bold text-lg text-[#1F1F1F]">
                JEE Advanced Physics 2026 — Masterclass
              </h3>

              <div className="p-3.5 bg-white rounded-md border border-[#E1E6EB] text-xs text-[#5E5E5E] space-y-1.5">
                <div className="font-bold text-[#1F1F1F] flex items-center justify-between">
                  <span>Current Topic:</span>
                  <span className="text-[#0056D2] font-mono">Lecture #14</span>
                </div>
                <p>Moment of Inertia, Gyration &amp; Pure Rolling on Inclines</p>
                <div className="text-[11px] text-[#0056D2] font-semibold flex items-center gap-1 pt-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0056D2]" />
                  <span>Led by Er. Alok Sir • Ex-IIT Delhi Faculty</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-emerald-700 font-bold">Includes DPP #14 with Video Solutions</span>
                <Link
                  href="/courses"
                  className="text-xs font-bold text-[#0056D2] hover:underline flex items-center gap-1"
                >
                  <span>Learn more</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars of the Hybrid Experience */}
      <section className="bg-white border-b border-[#E1E6EB] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#EBF3FF] text-[#0056D2] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#0056D2]" />
              </div>
              <h3 className="font-bold text-sm text-[#1F1F1F]">Coursera Syllabus Track</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                Structured week-by-week modular syllabus with milestone gates, reading materials, and verified digital certificates.
              </p>
            </div>

            <div className="p-5 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <Video className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="font-bold text-sm text-[#1F1F1F]">PW Live MS Teams Cohorts</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                High-energy live streaming classes directly inside Microsoft Teams with low-data audio mode and live student attendance.
              </p>
            </div>

            <div className="p-5 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-600" />
              </div>
              <h3 className="font-bold text-sm text-[#1F1F1F]">Daily Practice Problems (DPP)</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                3 curated high-yield practice problems after each lecture with instant scoring, formula derivations, and downloadable Kota notes.
              </p>
            </div>

            <div className="p-5 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-bold text-sm text-[#1F1F1F]">24/7 Dedicated Doubt Cell</h3>
              <p className="text-xs text-[#5E5E5E] leading-relaxed">
                PW Saarthi-inspired doubt engine where learners post timestamped questions and receive verified faculty solutions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* University & Academic Faculty Partnerships Bar */}
      <section className="bg-[#F5F7FA] border-b border-[#E1E6EB] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-[#5E5E5E]">
            We collaborate with leading academic faculties and competitive exam mentors
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 text-slate-600 font-bold text-sm">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-5 h-5 text-[#0056D2]" />
              <span>IIT Delhi Faculty Alumni</span>
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-5 h-5 text-[#0056D2]" />
              <span>National Physical Sciences Council</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-5 h-5 text-[#0056D2]" />
              <span>SikshaLive Academic Board</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Video className="w-5 h-5 text-[#0056D2]" />
              <span>Microsoft Teams for Education</span>
            </span>
          </div>
        </div>
      </section>

      {/* Featured Courses Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
              Featured Courses &amp; Specializations
            </h2>
            <p className="text-xs text-[#5E5E5E] mt-1">
              Top-rated programs with weekly structured syllabus, Daily DPPs, and verified certificates.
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
                      IIT Delhi Alumni Board
                    </span>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      DPP Included
                    </span>
                  </div>
                  <p className="text-xs text-[#5E5E5E] line-clamp-2">
                    {course.description}
                  </p>
                  <div className="flex items-center space-x-1.5 text-xs">
                    <span className="font-bold text-[#1F1F1F]">4.95</span>
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span className="text-[#5E5E5E]">(48,200+ reviews)</span>
                    <span className="text-[#5E5E5E]">• {course.moduleCount} Weeks</span>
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
