/**
 * @module src/app/page.tsx
 * @description Public landing page & featured live batches showcase matching Stitch Design Tokens.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import {
  Video,
  Users,
  Award,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Flame,
  Radio,
  FileText,
} from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FF]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white flex items-center justify-center font-headline font-bold text-base shadow-sm group-hover:scale-105 transition-transform">
              SL
            </div>
            <div className="flex flex-col text-left">
              <span className="font-headline font-extrabold text-lg text-[#070235] tracking-tight leading-tight">
                Siksha<span className="text-[#4B41E1]">Live</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">
                Dual-Mode Learning
              </span>
            </div>
          </Link>

          <nav className="flex items-center space-x-3 sm:space-x-4">
            <Link
              href="/courses"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
            >
              Batches &amp; Catalog
            </Link>

            {session ? (
              <div className="flex items-center space-x-3">
                {session.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center text-xs font-bold bg-[#070235] hover:bg-[#1E1B4B] text-white px-4 py-2 rounded-xl shadow-sm transition"
                  >
                    Admin Studio
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center text-xs font-bold bg-[#4B41E1] hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-sm transition"
                  >
                    My Learning
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center text-xs font-bold bg-[#4B41E1] hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-sm transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#070235] via-[#1E1B4B] to-indigo-950 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#F59E0B_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Dual-Mode Hybrid EdTech Architecture</span>
          </div>

          <h1 className="font-headline font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
            Coursera Structured Progression <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-amber-200">
              Meets Physics Wallah Live Energy
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            Engineered for high-density batch coaching with seamless <strong>Microsoft Teams</strong> live sessions, structured module unlocking, anti-cheat timed assessments, and cryptographically verified completion certificates.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              href="/courses"
              className="inline-flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3.5 rounded-2xl font-headline font-bold text-sm shadow-lg transition transform hover:-translate-y-0.5"
            >
              <span>Explore Batches</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/15 text-white px-6 py-3.5 rounded-2xl font-headline font-bold text-sm border border-white/20 transition"
            >
              <span>Student Dashboard</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Architecture Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4B41E1] flex items-center justify-center">
              <Radio className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-[#070235]">Microsoft Teams Live</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Zero-latency interactive live classroom broadcasting directly inside verified cohort channels with automated session recording.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-[#070235]">Coursera-Style Syllabus</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Strict prerequisite sequence enforcement, downloadable handwritten lecture notes, and seamless progress tracking.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-[#070235]">Proctored Certification</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Anti-cheat timed final evaluation engine with tamper-proof public QR verification codes for academic and university validation.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline font-extrabold text-2xl text-[#070235]">
              Featured Live Cohorts &amp; Masterclasses
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Top rated batches currently broadcasting live on Microsoft Teams.
            </p>
          </div>

          <Link
            href="/courses"
            className="text-xs font-bold text-[#4B41E1] hover:underline flex items-center gap-1"
          >
            <span>View All Batches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div className="h-44 bg-gradient-to-br from-[#070235] to-indigo-900 p-5 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[11px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full bg-amber-400 text-slate-950">
                    {course.batchTag}
                  </span>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-md">
                    {course.deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
                  </span>
                </div>
                <h3 className="font-headline font-bold text-white text-base z-10 line-clamp-2">
                  {course.title}
                </h3>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="text-xs text-slate-500">{course.moduleCount} Modules</span>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#070235] hover:bg-[#1E1B4B] text-white text-xs font-bold transition"
                  >
                    <span>View Batch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
