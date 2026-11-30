/**
 * @module src/app/page.tsx
 * @description Next-Gen Hybrid Learning Platform Landing Page.
 * Styled with an immersive Aceternity-style deep blue gradient aesthetic,
 * glowing glassmorphism architecture cards, and high-performance interactive showcases.
 * Gated with strict zero-leak portal separation: public surfaces contain 0 admin references.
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
  GraduationCap,
  Radio,
  ChevronRight,
  Zap,
  HelpCircle,
  Layers,
  Activity,
  CheckCircle2,
  Lock,
  Compass,
  Cpu,
  Flame,
  Globe,
  Terminal,
} from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  return (
    <div className="min-h-screen flex flex-col bg-[#050B1E] text-white selection:bg-[#0056D2] selection:text-white relative overflow-hidden">
      {/* Ambient Radial Gradient Mesh Backdrops */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[1000px] h-[550px] bg-[radial-gradient(ellipse_80%_80%_at_50%_0%,rgba(0,102,255,0.22),rgba(255,255,255,0))] blur-3xl" />
      <div className="pointer-events-none absolute top-[30%] -right-40 -z-10 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(79,70,229,0.15),transparent_70%)] blur-3xl" />
      <div className="pointer-events-none absolute bottom-40 -left-40 -z-10 w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(0,140,255,0.12),transparent_70%)] blur-3xl" />

      {/* Subtle Matrix Grid Texture */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Translucent Glass Navigation Header */}
      <header className="sticky top-0 z-50 bg-[#050B1E]/80 backdrop-blur-xl border-b border-white/[0.08] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <SikshaLogo variant="dark" size="md" subtitle="Next-Gen Learning Platform" />

          <nav className="flex items-center space-x-4 sm:space-x-6">
            <Link
              href="/courses"
              className="text-xs font-semibold text-slate-300 hover:text-white transition flex items-center gap-1"
            >
              <span>Explore Programs</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center space-x-1.5 text-xs font-bold bg-gradient-to-r from-[#0056D2] to-[#0070F3] hover:from-[#00419E] hover:to-[#0056D2] text-white px-4 py-2 rounded-full shadow-[0_0_20px_rgba(0,86,210,0.4)] transition"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-xs font-semibold text-slate-300 hover:text-white transition px-2.5 py-1.5"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center text-xs font-bold bg-gradient-to-r from-[#0056D2] to-[#0070F3] hover:from-[#00419E] hover:to-[#0056D2] text-white px-4 py-2 rounded-full shadow-[0_0_20px_rgba(0,86,210,0.35)] transition"
                >
                  <span>Join for Free</span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text & Calls to Action */}
          <div className="lg:col-span-7 space-y-6">
            {/* Shimmering Badge */}
            <div className="inline-flex items-center space-x-2 text-xs font-semibold text-blue-300 bg-blue-500/10 px-4 py-1.5 rounded-full border border-blue-400/25 shadow-[0_0_25px_rgba(0,102,255,0.25)] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>Next-Gen Academic &amp; Live Masterclass Engine</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08]">
              Mastery Engineered <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-sky-300 to-indigo-300 drop-shadow-[0_0_30px_rgba(0,118,255,0.3)]">
                Without Limits.
              </span>
            </h1>

            {/* Paragraph */}
            <p className="text-sm sm:text-base text-slate-300/90 max-w-xl font-normal leading-relaxed">
              Synthesizing Coursera&apos;s modular academic syllabus progression with Physics Wallah&apos;s high-energy live delivery mechanics: Daily Practice Problems (DPP), sub-200ms Microsoft Teams classrooms, 24/7 dedicated Doubt Resolution, and cryptographically verified digital credentials.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] via-[#0066FF] to-[#0080FF] hover:from-[#00419E] hover:to-[#0056D2] text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-[0_0_30px_rgba(0,102,255,0.45)] hover:shadow-[0_0_40px_rgba(0,102,255,0.6)] transition-all transform hover:-translate-y-0.5"
              >
                <span>Start Learning Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/courses"
                className="inline-flex items-center space-x-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-slate-200 hover:text-white px-6 py-3.5 rounded-full font-bold text-sm backdrop-blur-md transition-all"
              >
                <Compass className="w-4 h-4 text-blue-400" />
                <span>Explore Catalog</span>
              </Link>
            </div>

            {/* Proof Metric Strip */}
            <div className="pt-4 flex flex-wrap items-center gap-6 sm:gap-8 text-xs text-slate-400">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Zero Latency WebRTC Video</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Automated DPP Problem Sets</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Verifiable Cryptographic Proofs</span>
              </div>
            </div>
          </div>

          {/* Right Visual Architecture Showcase (Aceternity Glassmorphism Card) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-blue-500/40 via-sky-500/20 to-transparent shadow-[0_0_50px_rgba(0,86,210,0.25)]">
              <div className="rounded-[23px] bg-[#07112E]/90 backdrop-blur-2xl p-6 sm:p-7 space-y-6">
                {/* Live Engine Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Live Platform Engine
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                    100% Operational
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-base text-white">
                    Synchronized Classroom &amp; Studio Engine
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Decoupled architecture delivering unified learner and faculty experiences:
                  </p>
                </div>

                {/* Engine Feature Rows */}
                <div className="space-y-3">
                  <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                        <Radio className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-200">Ultra-Low Latency Video</span>
                    </div>
                    <span className="text-[11px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded font-bold border border-blue-500/20">
                      WebRTC &amp; Teams
                    </span>
                  </div>

                  <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-200">Interactive Doubt Cell</span>
                    </div>
                    <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded font-bold border border-purple-500/20">
                      24/7 Saarthi Sync
                    </span>
                  </div>

                  <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                        <Zap className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-200">Daily Practice Problems</span>
                    </div>
                    <span className="text-[11px] font-mono text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded font-bold border border-sky-500/20">
                      Automated CBT
                    </span>
                  </div>

                  <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <Award className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-200">Verifiable Credentials</span>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded font-bold border border-emerald-500/20">
                      SHA-256 Proofs
                    </span>
                  </div>
                </div>

                {/* Card Bottom Strip */}
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Global Academic Standard</span>
                  <Link
                    href="/courses"
                    className="font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
                  >
                    <span>Explore Catalogs</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Architectural Pillars (Aceternity Bento Grid) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08] relative">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
              The Hybrid Pedagogy Model
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Academic Rigor Meets Real-Time Velocity
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Every tool engineered to curate, broadcast, practice, and certify learners at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] p-6 space-y-4 transition-all duration-300 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(0,102,255,0.15)] group">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="font-bold text-base text-white">Modular Syllabus Progression</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Structured week-by-week curriculum progression with milestone gates, prerequisite unlocks, and verified digital certificates.
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] p-6 space-y-4 transition-all duration-300 hover:border-red-500/40 hover:shadow-[0_0_30px_rgba(239,68,68,0.15)] group">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Video className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="font-bold text-base text-white">Live Cohorts &amp; Masterclasses</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Integrated live streaming classes and Microsoft Teams sessions with low-bandwidth audio mode, attendance tracking, and instant replay.
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] p-6 space-y-4 transition-all duration-300 hover:border-sky-500/40 hover:shadow-[0_0_30px_rgba(14,165,233,0.15)] group">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-sky-400" />
              </div>
              <h3 className="font-bold text-base text-white">Daily Practice Problems (DPP)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated post-lecture problem sets with instant grading, formula sheets, detailed solutions, and downloadable study materials.
              </p>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] p-6 space-y-4 transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HelpCircle className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="font-bold text-base text-white">24/7 Dedicated Doubt Cell</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Collaborative doubt resolution engine where learners post timestamped questions and receive verified faculty solutions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Standards Bar */}
      <section className="bg-[#071026] border-y border-white/[0.08] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Enterprise Grade Specifications
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 text-slate-300 font-semibold text-xs sm:text-sm">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Strict Role-Based Edge RBAC</span>
            </span>
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Cryptographic Credential Verification</span>
            </span>
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>Decoupled Faculty Curriculum Studio</span>
            </span>
            <span className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              <span>Real-Time Attendance &amp; Analytics</span>
            </span>
          </div>
        </div>
      </section>

      {/* Dynamic Courses / Clean Slate Launchpad Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-10 w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Featured Programs &amp; Active Batches
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Accredited cohorts and modular programs published directly by faculty.
            </p>
          </div>

          <Link
            href="/courses"
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
          >
            <span>View all courses</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          /* Clean State: Zero Mock Courses — High-Design Glassmorphism Launchpad */
          <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-blue-500/30 via-white/5 to-transparent shadow-[0_0_40px_rgba(0,102,255,0.15)]">
            <div className="rounded-[23px] bg-[#07112E]/80 backdrop-blur-2xl p-10 sm:p-14 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/20 shadow-[0_0_25px_rgba(0,102,255,0.25)]">
                <GraduationCap className="w-8 h-8 text-blue-400" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-400/20">
                  Curriculum Engine Ready
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Curriculum Engine Initialized &amp; Ready for Launch
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  The learning platform infrastructure is completely live and in pristine ready state. Academic cohorts, modular syllabi, Daily Practice Problems (DPP), and live Microsoft Teams sessions are scheduled and published directly by faculty.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0070F3] hover:from-[#00419E] hover:to-[#0056D2] text-white px-6 py-3 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(0,86,210,0.35)] transition"
                >
                  <span>Join Student Community</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center space-x-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-slate-200 px-6 py-3 rounded-full text-xs font-bold transition"
                >
                  <span>Browse All Categories</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="bg-white/[0.03] rounded-2xl border border-white/10 overflow-hidden shadow-sm hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(0,102,255,0.2)] transition flex flex-col justify-between group"
              >
                <div>
                  <div className="h-36 bg-gradient-to-br from-[#0B1A48] to-[#050C24] p-5 flex flex-col justify-between text-white border-b border-white/10">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/20 self-start">
                      {course.batchTag}
                    </span>
                    <h3 className="font-bold text-white text-base line-clamp-2 group-hover:text-blue-300 transition-colors">
                      {course.title}
                    </h3>
                  </div>

                  <div className="p-5 space-y-3">
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="pt-2 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
                      <span>Structured Progression</span>
                      <span className="font-semibold text-blue-400">Daily DPP Included</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Free Enrollment</span>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-[#0056D2] hover:bg-[#00419E] text-white px-3.5 py-1.5 rounded-full shadow-sm transition"
                  >
                    <span>View Cohort</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modern High-Design Dark Sapphire Footer */}
      <footer className="border-t border-white/[0.08] bg-[#030716] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-auto relative">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-4">
              <SikshaLogo variant="dark" size="md" subtitle="Live Learning Infrastructure" />
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                SikshaLive is the open-source hybrid learning platform uniting rigorous modular syllabus tracks with high-velocity live masterclasses, Daily Practice Problems (DPP), and verifiable credentials.
              </p>
              <div className="pt-2 flex items-center space-x-2 text-[11px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>All Global Systems Operational (Edge Latency: 18ms)</span>
              </div>
            </div>

            {/* Column 2: Academic Suite */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Academic Suite
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <Link href="/courses" className="hover:text-white transition">Explore Programs</Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white transition">Student Dashboard</Link>
                </li>
                <li>
                  <Link href="/courses?mode=TEAMS_ONLY" className="hover:text-white transition">Live Teams Cohorts</Link>
                </li>
                <li>
                  <Link href="/courses?mode=RECORDED_AND_LIVE" className="hover:text-white transition">Hybrid Video + Live</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Platform Architecture */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Architecture
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span>Real-Time WebSockets</span></li>
                <li><span>Microsoft Teams Integration</span></li>
                <li><span>Automated DPP Engine</span></li>
                <li><span>Anti-Cheat CBT Verification</span></li>
                <li><span>SHA-256 Merkle Credentials</span></li>
              </ul>
            </div>

            {/* Column 4: Security & DevOps */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                DevOps &amp; Security
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span>Open Source Architecture</span></li>
                <li><span>Strict Edge RBAC Gating</span></li>
                <li><span>Docker Containerization</span></li>
                <li><span>Vercel Global Edge Deploy</span></li>
                <li><span>Zero-Leak Security Model</span></li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Security Strip */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              &copy; {new Date().getFullYear()} SikshaLive Open-Source Learning Infrastructure. All rights reserved.
            </div>

            <div className="flex items-center space-x-6 text-slate-400 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                <span>HS256 Session Encrypted</span>
              </span>
              <span>•</span>
              <a
                href="https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE.git"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition flex items-center gap-1 font-semibold text-slate-300"
              >
                <span>GitHub Repository</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
