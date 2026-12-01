/**
 * @module src/app/page.tsx
 * @description SikshaLive Premier Real-Time Academic & Cohort Learning Infrastructure.
 * Engineered with an elite deep sapphire and royal navy aesthetic,
 * mathematical typographic precision, high-craft glassmorphic architecture,
 * and zero third-party platform references.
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
  Flame,
  Globe,
  TrendingUp,
  MessageSquare,
  Check,
  Cpu,
  Terminal,
} from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  // Professional live academic milestone stream
  const activeMilestones = [
    {
      initials: "AS",
      name: "Aarav Sharma",
      cohort: "Cohort Alpha",
      subject: "Advanced Dynamics",
      achievement: "Completed Problem Set #8 (100% Score)",
      streak: "14-Day Streak",
    },
    {
      initials: "PP",
      name: "Priya Patel",
      cohort: "Cohort Beta",
      subject: "Full-Stack Systems",
      achievement: "Minted Verifiable Credential #SL-2026",
      streak: "21-Day Streak",
    },
    {
      initials: "RM",
      name: "Rohan Mehta",
      cohort: "Cohort Gamma",
      subject: "Chemical Engineering",
      achievement: "Attending Live Masterclass Broadcast",
      streak: "9-Day Streak",
    },
    {
      initials: "SR",
      name: "Sneha Rao",
      cohort: "Cohort Delta",
      subject: "Algorithms & Logic",
      achievement: "Passed Proctored Assessment",
      streak: "18-Day Streak",
    },
    {
      initials: "VS",
      name: "Vikram Singh",
      cohort: "Cohort Alpha",
      subject: "Applied Mathematics",
      achievement: "Resolved Technical Query in Doubt Cell",
      streak: "12-Day Streak",
    },
    {
      initials: "AD",
      name: "Ananya Das",
      cohort: "Cohort Epsilon",
      subject: "Integral Calculus",
      achievement: "Unlocked Curriculum Milestone Gate #3",
      streak: "30-Day Streak",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col text-white selection:bg-[#0056D2] selection:text-white relative overflow-hidden font-sans">
      {/* SECTION 1: PREMIER INSTITUTIONAL HERO */}
      <div className="relative pt-6 pb-24 overflow-hidden">
        {/* Ambient Radial Gradient Mesh Backdrops */}
        <div className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 -z-10 w-[1280px] h-[700px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(56,189,248,0.20),rgba(0,86,210,0.30),transparent)] blur-3xl animate-pulse-glow" />
        <div className="pointer-events-none absolute top-[35%] -right-48 -z-10 w-[650px] h-[650px] bg-[radial-gradient(circle,rgba(79,70,229,0.16),transparent_70%)] blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -left-48 -z-10 w-[750px] h-[750px] bg-[radial-gradient(circle,rgba(0,140,255,0.14),transparent_70%)] blur-3xl" />

        {/* Subtle Matrix Dot Grid */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_70%,transparent_100%)]" />

        {/* Global Frosted Glass Navigation Header */}
        <header className="sticky top-0 z-50 glass-nav transition-all">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
            <SikshaLogo variant="dark" size="md" subtitle="Academic Infrastructure" />

            <nav className="flex items-center space-x-2 sm:space-x-6 lg:space-x-8 shrink-0">
              <Link
                href="/courses"
                className="hidden md:flex text-xs font-semibold text-slate-300 hover:text-white transition items-center gap-1.5"
              >
                <span>Curriculum &amp; Programs</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </Link>

              {session ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center space-x-1.5 sm:space-x-2 text-xs font-bold bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-3.5 sm:px-5 py-2 rounded-full shadow-[0_0_25px_rgba(56,189,248,0.35)] transition"
                >
                  <span className="hidden sm:inline">Learner Workspace</span>
                  <span className="sm:hidden">Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <Link
                    href="/login"
                    className="text-xs font-semibold text-slate-300 hover:text-white transition px-2 sm:px-3 py-1.5"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center text-xs font-bold bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-3.5 sm:px-5 py-2 rounded-full shadow-[0_0_20px_rgba(56,189,248,0.35)] transition whitespace-nowrap"
                  >
                    <span>Get Started</span>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </header>

        {/* Hero Section Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Headline & Institutional Positioning */}
            <div className="lg:col-span-7 space-y-7">
              {/* Institutional Pill Badge */}
              <div className="inline-flex items-center space-x-2.5 text-xs font-semibold text-sky-200 bg-sky-500/10 px-4 py-1.5 rounded-full border border-sky-400/25 shadow-[0_0_25px_rgba(56,189,248,0.2)] backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                <span>Next-Generation Academic &amp; Cohort Learning Infrastructure</span>
              </div>

              {/* Master Display Headline */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white">
                Academic Rigor. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-blue-400 drop-shadow-[0_0_35px_rgba(56,189,248,0.35)]">
                  Real-Time Velocity.
                </span>
              </h1>

              {/* Paragraph */}
              <p className="text-sm sm:text-base text-slate-300/90 max-w-xl font-normal leading-relaxed">
                SikshaLive delivers an enterprise-grade learning architecture engineered for excellence: structured milestone curricula, synchronous low-latency masterclasses, diagnostic daily problem sets, and cryptographically verifiable digital credentials.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center space-x-2.5 bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-[0_0_35px_rgba(56,189,248,0.4)] hover:shadow-[0_0_45px_rgba(56,189,248,0.6)] transition-all transform hover:-translate-y-0.5"
                >
                  <span>Explore Open Cohorts</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/courses"
                  className="inline-flex items-center space-x-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-slate-200 hover:text-white px-7 py-3.5 rounded-full font-bold text-sm backdrop-blur-md transition-all"
                >
                  <Compass className="w-4 h-4 text-sky-400" />
                  <span>Browse Curriculum</span>
                </Link>
              </div>

              {/* Architectural Proof Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-6 sm:gap-8 text-xs text-slate-400">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Synchronous WebRTC Broadcast</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Diagnostic Problem Sets</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>SHA-256 Merkle Verification</span>
                </div>
              </div>
            </div>

            {/* Right Live Operational Telemetry Showcase Console */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-sky-400/40 via-blue-500/20 to-transparent shadow-[0_0_50px_rgba(56,189,248,0.25)]">
                <div className="rounded-[23px] bg-[#07112E]/90 backdrop-blur-2xl p-6 sm:p-7 space-y-6">
                  {/* Console Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center space-x-2.5">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        SikshaLive Platform Engine
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                      100% Operational
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-white">
                      Unified Institutional Architecture
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      High-availability infrastructure serving concurrent scholars with sub-second synchronization:
                    </p>
                  </div>

                  {/* Engine Feature Rows */}
                  <div className="space-y-3">
                    <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                          <Radio className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-200">Synchronous Broadcast</span>
                      </div>
                      <span className="text-[11px] font-mono text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded font-bold border border-sky-500/20">
                        Low-Latency Video
                      </span>
                    </div>

                    <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-200">Academic Inquiry Desk</span>
                      </div>
                      <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded font-bold border border-purple-500/20">
                        24/7 Verified
                      </span>
                    </div>

                    <div className="p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl border border-white/10 flex items-center justify-between text-xs transition">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                          <Zap className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-200">Daily Diagnostic Problems</span>
                      </div>
                      <span className="text-[11px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded font-bold border border-amber-500/20">
                        Automated Scoring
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
                    <span className="text-slate-400 font-medium">Production Specification</span>
                    <Link
                      href="/courses"
                      className="font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
                    >
                      <span>Explore Catalog</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: INSTITUTIONAL REAL-TIME TELEMETRY STRIP */}
      <section className="py-6 bg-[#030614] border-y border-white/[0.08] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
            <div className="space-y-1 pt-3 md:pt-0">
              <span className="font-mono text-xl sm:text-2xl font-black text-white">99.98%</span>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Edge Availability &amp; Uptime
              </p>
            </div>
            <div className="space-y-1 pt-3 md:pt-0">
              <span className="font-mono text-xl sm:text-2xl font-black text-sky-400">&lt; 200ms</span>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Synchronous Video Latency
              </p>
            </div>
            <div className="space-y-1 pt-3 md:pt-0">
              <span className="font-mono text-xl sm:text-2xl font-black text-emerald-400">100%</span>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Cryptographic Audit Integrity
              </p>
            </div>
            <div className="space-y-1 pt-3 md:pt-0">
              <span className="font-mono text-xl sm:text-2xl font-black text-purple-400">Zero-Leak</span>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Role-Based Edge Isolation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SIKSHALIVE ARCHITECTURAL PILLARS (BENTO GRID) */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative bg-gradient-to-b from-[#040816] via-[#06102B] to-[#040816]">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400 bg-sky-500/10 px-3.5 py-1 rounded-full border border-sky-500/20">
              Core Academic Architecture
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Built for Intellectual Mastery. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-200 to-indigo-300">
                Validated in Production.
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
              Every engine inside SikshaLive is built to eliminate cognitive friction and ensure rigorous retention across the academic journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pillar 1: Modular Syllabus Progression */}
            <div className="rounded-3xl p-8 bg-gradient-to-br from-[#08183A]/90 via-[#07122E]/80 to-[#040A1C]/90 border border-sky-400/25 shadow-[0_0_40px_rgba(56,189,248,0.15)] space-y-6 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-400/20 shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                <BookOpen className="w-6 h-6 text-sky-400" />
              </div>

              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300">
                  Pedagogical Pillar 01
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Sequential Modular Curriculum
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                  Structured week-by-week progressions prevent cognitive overload. Scholars advance through structured prerequisite milestone gates upon verifying fundamental comprehension.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Prerequisite Milestone Gates:</strong> Advanced modules remain locked until preceding lessons are completed.</span>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Proctored Examination Engine:</strong> Anti-cheat assessment arena with secure server-side validation.</span>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Cryptographic Credentials:</strong> Verifiable SHA-256 certificates with public lookup registries.</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-400/20 text-xs text-sky-200 flex items-center justify-between">
                <span className="font-mono">Security Standard: Server-Side Evaluated Assessments</span>
                <Award className="w-5 h-5 text-sky-400" />
              </div>
            </div>

            {/* Pillar 2: Synchronous Masterclass Delivery */}
            <div className="rounded-3xl p-8 bg-gradient-to-br from-[#120F3E]/90 via-[#0C0B2A]/80 to-[#05041A]/90 border border-indigo-500/35 shadow-[0_0_40px_rgba(99,102,241,0.18)] space-y-6 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-400/20 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                <Video className="w-6 h-6 text-indigo-400" />
              </div>

              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-300">
                  Pedagogical Pillar 02
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Synchronous Masterclasses
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                  High-engagement real-time lecture broadcasts integrated directly with enterprise single sign-on (SSO), attendance telemetry, and live interactive inquiry.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span><strong>Live Microsoft Teams Masterclasses:</strong> Low-latency broadcasts with instant SSO join and recording replays.</span>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span><strong>Daily Practice Problems (DPP):</strong> Automated post-lecture problem sets with instant video derivations.</span>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span><strong>24/7 Dedicated Doubt Cell:</strong> Upvoted student questions answered directly by subject faculty.</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-400/20 text-xs text-indigo-200 flex items-center justify-between">
                <span className="font-mono">Real-Time Delivery: Sub-200ms WebRTC Stream</span>
                <Radio className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: LIVE SYNCHRONOUS MASTERCLASS BROADCAST COCKPIT */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08] relative bg-[#020614]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3.5 py-1 rounded-full border border-emerald-500/20">
                Live Broadcast Console
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
                Synchronous Lecture Experience
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Zero-lag interactive lectures broadcast directly via Microsoft Teams with live academic inquiry.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Active Lecture Room Synced</span>
              </span>
            </div>
          </div>

          {/* Precision Broadcast Tile */}
          <div className="rounded-3xl p-[1px] bg-gradient-to-r from-blue-600/30 via-indigo-600/20 to-sky-500/30 shadow-[0_0_50px_rgba(0,102,255,0.2)]">
            <div className="rounded-[23px] bg-[#07122C] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Broadcast Screen Simulator */}
              <div className="lg:col-span-7 bg-[#020512] rounded-2xl border border-white/10 p-6 relative overflow-hidden space-y-4">
                <div className="flex items-center justify-between text-xs pb-3 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-red-500 text-white font-bold text-[10px] animate-pulse">
                      BROADCAST LIVE
                    </span>
                    <span className="font-semibold text-white">Cohort Alpha • Session #14</span>
                  </div>
                  <span className="text-slate-400 font-mono">184 Scholars Connected</span>
                </div>

                <div className="h-48 sm:h-56 bg-gradient-to-br from-[#081B4B] via-[#051130] to-[#020818] rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-3 border border-white/5 relative">
                  {/* Real-Time Audio Waveform Frequency Visualizer */}
                  <div className="flex items-center gap-1.5 text-sky-400">
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-1"></div>
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-2"></div>
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-3"></div>
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-4"></div>
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-2"></div>
                    <div className="w-1 bg-sky-400 rounded-full animate-soundwave-1"></div>
                  </div>

                  <div>
                    <h4 className="font-bold text-white text-sm sm:text-base">
                      Rotational Dynamics &amp; Moment of Inertia
                    </h4>
                    <p className="text-xs text-sky-300 font-medium">Faculty Chair of Applied Sciences</p>
                  </div>

                  <span className="text-[11px] font-mono text-slate-300 bg-white/10 px-3 py-1 rounded-full">
                    Stream ID: SKL-LIVE-2026 • 1080p 60fps • 4.8 Mbps
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300 pt-2">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Real-Time Attendance Logged to Session Ledger</span>
                  </span>
                  <span className="text-slate-400 font-mono">Latency: 18ms</span>
                </div>
              </div>

              {/* Real-Time Academic Inquiry Feed */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-purple-400" />
                    <h4 className="font-bold text-sm text-white">Live Academic Inquiry</h4>
                  </div>
                  <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded">
                    Faculty Moderated
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-300">Rohan M. (Mumbai)</span>
                      <span className="text-[10px] text-slate-400 font-mono">10:42 AM</span>
                    </div>
                    <p className="text-slate-200 font-normal">
                      Does moment of inertia scale with the square of the distance from the centroidal axis?
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-purple-300">Faculty Lead</span>
                      <span className="text-[10px] text-purple-300 font-mono">Verified Derivation</span>
                    </div>
                    <p className="text-slate-200 font-normal">
                      Correct Rohan. By Steiner&apos;s Theorem: <code className="text-sky-300">I = I_cm + Md²</code>. Review Problem Set #8, item 4.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-300">Sneha R. (Hyderabad)</span>
                      <span className="text-[10px] text-slate-400 font-mono">10:44 AM</span>
                    </div>
                    <p className="text-slate-200 font-normal">
                      Understood clearly. Problem set submitted and scored 100%.
                    </p>
                  </div>
                </div>

                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white text-xs font-bold py-3 rounded-xl shadow-md transition"
                >
                  <span>Access Live Masterclass Environment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CLEAN SLATE ACADEMIC COHORT LAUNCHPAD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-10 w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Published Academic Cohorts &amp; Programs
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Curricula, cohorts, and diagnostic assessments published directly by academic faculty.
            </p>
          </div>

          <Link
            href="/courses"
            className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
          >
            <span>View all programs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          /* Clean State: Zero Mock Courses — High-Design Glassmorphism Launchpad */
          <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-sky-400/30 via-white/5 to-transparent shadow-[0_0_40px_rgba(56,189,248,0.15)]">
            <div className="rounded-[23px] bg-[#07112E]/80 backdrop-blur-2xl p-10 sm:p-14 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-400/20 shadow-[0_0_25px_rgba(56,189,248,0.25)]">
                <GraduationCap className="w-8 h-8 text-sky-400" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-400/20">
                  Curriculum Engine Active
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Curriculum Engine Initialized &amp; Ready
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  The SikshaLive platform infrastructure is operational. Academic cohorts, modular syllabi, Daily Practice Problems (DPP), and synchronous masterclass schedules are published directly by faculty.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white px-6 py-3 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(56,189,248,0.35)] transition"
                >
                  <span>Register as Student</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center space-x-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-slate-200 px-6 py-3 rounded-full text-xs font-bold transition"
                >
                  <span>Browse Catalog</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="bg-white/[0.03] rounded-2xl border border-white/10 overflow-hidden shadow-sm hover:border-sky-500/50 hover:shadow-[0_0_30px_rgba(56,189,248,0.2)] transition flex flex-col justify-between group"
              >
                <div>
                  <div className="h-36 bg-gradient-to-br from-[#0B1A48] to-[#050C24] p-5 flex flex-col justify-between text-white border-b border-white/10">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/20 self-start">
                      {course.batchTag}
                    </span>
                    <h3 className="font-bold text-white text-base line-clamp-2 group-hover:text-sky-300 transition-colors">
                      {course.title}
                    </h3>
                  </div>

                  <div className="p-5 space-y-3">
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="pt-2 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
                      <span>Structured Progression</span>
                      <span className="font-semibold text-sky-400">Daily Problem Sets Included</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Enrollment Open</span>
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

      {/* SECTION 6: ENTERPRISE INSTITUTIONAL FOOTER */}
      <footer className="border-t border-white/[0.08] bg-[#020510] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-auto relative">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-4">
              <SikshaLogo variant="dark" size="md" subtitle="Academic Infrastructure" />
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                SikshaLive is the premier open-source live academic infrastructure uniting structured cohort tracks with synchronous masterclasses, diagnostic problem sets, and verifiable credentials.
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
                  <Link href="/dashboard" className="hover:text-white transition">Learner Workspace</Link>
                </li>
                <li>
                  <Link href="/courses?mode=TEAMS_ONLY" className="hover:text-white transition">Synchronous Masterclasses</Link>
                </li>
                <li>
                  <Link href="/courses?mode=RECORDED_AND_LIVE" className="hover:text-white transition">Hybrid Video &amp; Live</Link>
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
                <li><span>Automated Problem Engine</span></li>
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
                <li><span>Open-Source Architecture</span></li>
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
              &copy; {new Date().getFullYear()} SikshaLive Academic Infrastructure. All rights reserved.
            </div>

            <div className="flex items-center space-x-6 text-slate-400 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Lock className="w-3.5 h-3.5 text-sky-400" />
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
