/**
 * @module src/app/page.tsx
 * @description SikshaLive Landing Page crafted in the clean Forest Teal (#084036), Mint (#8EF3B8),
 * and Warm Sand (#F3F2E7 / #FAFBF8) editorial SaaS EdTech aesthetic.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { getPlatformShowcaseReviews } from "@/services/review.service";
import SikshaLogo, { SikshaBrandMark } from "@/components/brand/SikshaLogo";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getLeaderboardSnapshot } from "@/services/leaderboard.service";
import LeaderboardBoard from "@/components/leaderboard/LeaderboardBoard";
import {
  LandingMobileNav,
  LandingTracksCarousel,
  LandingFaqAccordion,
} from "@/components/landing/LandingInteractiveSections";
import {
  Globe,
  BookOpen,
  Award,
  Infinity as InfinityIcon,
  Headphones,
  ArrowRight,
  Radio,
  Star,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const VALUE_PILLARS = [
  {
    icon: Globe,
    text: "Cohort learners collaborating live across cities & campuses",
  },
  {
    icon: BookOpen,
    text: "Faculty-authored structured syllabus & Daily Practice Problems",
  },
  {
    icon: Award,
    text: "Cryptographically verified certificates & public Scholar Profiles",
  },
  {
    icon: InfinityIcon,
    text: "Self-paced recorded replays paired with interactive live masterclasses",
  },
  {
    icon: Headphones,
    text: "Readily available academic support from our 24/7 faculty Query Panel",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getCurrentSession();
  const [courses, reviewShowcase] = await Promise.all([
    getCatalogCourses(session?.sub),
    getPlatformShowcaseReviews(2),
  ]);
  const leaderboardSnapshot = await getLeaderboardSnapshot({
    limit: 5,
    viewerUserId: session?.sub,
  });
  const featuredCourses = courses.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF8] text-[#084036] overflow-x-clip">
      {/* 1. Top Forest Teal Announcement Strip */}
      <div className="bg-[#084036] text-white text-[11px] sm:text-xs font-medium py-2.5 px-4 text-center">
        <span>
          Admissions open for 2026 live cohorts —{" "}
          <Link href="/courses" className="underline decoration-[#8EF3B8] underline-offset-4 hover:text-[#8EF3B8] transition">
            explore programs &amp; verified certificates
          </Link>
        </span>
      </div>

      {/* 2. Sticky Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F3F2E7]/90 backdrop-blur-md border-b border-[#E6E8E0]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 relative">
          <SikshaLogo variant="light" size="md" />

          {/* Desktop Centered Nav */}
          <nav className="hidden md:flex items-center space-x-5 lg:space-x-7 text-xs font-medium text-[#084036]">
            <Link href="/courses" className="hover:text-[#147A65] transition whitespace-nowrap">
              Courses
            </Link>
            <Link href="/masterclasses" className="hover:text-[#147A65] transition whitespace-nowrap">
              Masterclasses
            </Link>
            <Link href="/first-year" className="hover:text-[#147A65] transition whitespace-nowrap">
              1st-Year Hub
            </Link>
            <Link href="/ambassadors" className="hover:text-[#147A65] transition whitespace-nowrap">
              Campus CRs
            </Link>
            <Link href="/id-card" className="hover:text-[#147A65] transition whitespace-nowrap">
              ID Card
            </Link>
            <a href="#why-siksha" className="hover:text-[#147A65] transition whitespace-nowrap">
              About
            </a>
            <a href="#faq" className="hover:text-[#147A65] transition whitespace-nowrap">
              Support
            </a>
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-3 shrink-0">
            {session ? (
              <Link href="/dashboard" className="btn-mint px-5 py-2 text-xs gap-1.5 whitespace-nowrap">
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs font-medium text-[#084036] hover:text-[#147A65] px-3 py-2 transition whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link href="/register" className="btn-mint px-5 py-2 text-xs whitespace-nowrap">
                  Try for free
                </Link>
              </>
            )}
          </div>

          {/* Mobile Nav Toggle */}
          <LandingMobileNav isAuthenticated={!!session} />
        </div>
      </header>

      {/* 3. Hero Canvas (Warm Sand Surface with Mint Ambient Glow) */}
      <div className="relative bg-[#F3F2E7] border-b border-[#E6E8E0] overflow-x-clip">
        {/* Top-left & Top-right Soft Mint Ambient Auras */}
        <div
          className="pointer-events-none absolute -top-28 -left-24 w-[540px] h-[540px] rounded-full bg-[#8EF3B8]/35 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-16 -right-24 w-[360px] h-[360px] rounded-full bg-[#8EF3B8]/20 blur-[100px]"
          aria-hidden="true"
        />

        {/* Centered Editorial Hero */}
        <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-16 sm:pb-24 text-center">
          <div className="max-w-4xl mx-auto space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E6E8E0] text-[#084036] text-[11px] font-medium shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#147A65] animate-pulse" />
              <span>2026 Live Cohorts &bull; Structured Learning &bull; Verified Credentials</span>
            </div>

            <h1 className="font-headline font-medium text-[32px] sm:text-5xl lg:text-[58px] tracking-[-0.03em] leading-[1.07] text-[#084036] max-w-3xl mx-auto">
              Master real skills through live interactive cohorts
            </h1>

            <p className="text-sm sm:text-[17px] text-[#4B5B56] max-w-xl mx-auto leading-[1.6]">
              Structured online courses, synchronous faculty masterclasses, and Daily Practice Problems built to take learners from foundational concepts to verifiable credentials.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={session ? "/dashboard" : "/register"}
                className="btn-forest px-7 py-3.5 text-xs sm:text-sm gap-2"
              >
                <span>{session ? "Go to dashboard" : "Try for free"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/courses"
                className="btn-outline-forest px-6 py-3.5 text-xs sm:text-sm bg-white/75"
              >
                Explore courses
              </Link>
            </div>
          </div>

          {/* Flowing Mint Wave Ribbon Behind Showcase Visual */}
          <div className="relative mt-10 sm:mt-14">
            <svg
              viewBox="0 0 1440 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -left-[16%] top-1/2 -translate-y-1/2 w-[132%] h-36 sm:h-52 text-[#8EF3B8] opacity-95"
              aria-hidden="true"
            >
              <path
                d="M-60 95C160 215 350 185 575 100C800 15 1010 175 1235 110C1360 74 1455 36 1530 78"
                stroke="currentColor"
                strokeWidth="30"
                strokeLinecap="round"
              />
            </svg>

            {/* Centered Hero Showcase Window */}
            <div className="relative z-10 max-w-4xl mx-auto rounded-[28px] bg-white p-2.5 sm:p-4 shadow-[0_28px_70px_-18px_rgba(8,64,54,0.18)] border border-[#E6E8E0]">
              {/* Minimal Window Top Bar */}
              <div className="flex items-center justify-between gap-3 px-2.5 pb-2.5 sm:pb-3 text-[11px] text-[#6D7D77]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#084036]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8EF3B8]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6E8E0]" />
                  </div>
                  <span className="truncate font-medium text-[#4B5B56]">
                    SikshaLive Classroom &bull; Cohort Broadcast
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] font-semibold text-[10px] shrink-0">
                  <Radio className="w-3 h-3 text-[#147A65] animate-pulse" />
                  <span>Live Ready</span>
                </span>
              </div>

              {/* Dual-Tone Classroom Stage */}
              <div className="rounded-2xl bg-[#084036] text-white p-5 sm:p-7 text-left grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-center">
                <div className="md:col-span-7 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#8EF3B8] flex items-center justify-center shrink-0 shadow-sm">
                      <SikshaBrandMark variant="dark" className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#8EF3B8] font-semibold block">
                        Interactive Live Masterclass
                      </span>
                      <span className="text-xs text-[#C9E5DC]">
                        Synchronous Teams + On-Demand HD Replays
                      </span>
                    </div>
                  </div>

                  <h2 className="font-headline font-medium text-xl sm:text-[26px] leading-[1.2] text-white">
                    Structured weekly syllabus, Daily Practice Problems &amp; instant faculty guidance.
                  </h2>

                  <div className="flex items-center gap-3 pt-0.5">
                    <div className="inline-flex items-end gap-1 h-4 px-2.5 py-1 rounded-full bg-white/10">
                      <span className="w-1 bg-[#8EF3B8] rounded-full h-2 animate-soundwave" />
                      <span className="w-1 bg-[#8EF3B8] rounded-full h-3.5 animate-soundwave-slow" />
                      <span className="w-1 bg-[#8EF3B8] rounded-full h-2.5 animate-soundwave" />
                      <span className="w-1 bg-[#8EF3B8] rounded-full h-4 animate-soundwave-slow" />
                    </div>
                    <span className="text-[11px] text-[#C9E5DC]">
                      Faculty Query Panel &bull; Active Support
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-[#FAFBF8]">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/10 px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#8EF3B8]" />
                      Teams Live Masterclasses
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/10 px-3 py-1 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#8EF3B8]" />
                      SHA-Verifiable Credentials
                    </span>
                  </div>
                </div>

                {/* High-Contrast Light Card Inside Dark Stage */}
                <div className="md:col-span-5 bg-[#FAFBF8] text-[#084036] rounded-2xl p-4 sm:p-5 border border-[#E6E8E0] space-y-3.5 shadow-md">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Cohort Mastery</span>
                    <span className="text-[#147A65]">94% Complete</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E6E8E0] overflow-hidden">
                    <div className="h-full w-[94%] rounded-full bg-[#084036]" />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-white border border-[#E6E8E0] rounded-xl px-3 py-2">
                      <span className="font-medium text-[#084036]">Module Quiz &amp; DPP</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] font-semibold text-[10px]">
                        18 / 20 Passed
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-white border border-[#E6E8E0] rounded-xl px-3 py-2">
                      <span className="font-medium text-[#084036]">Scholar Profile</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] font-semibold text-[10px]">
                        Badges Ready
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-[#084036] text-white rounded-xl px-3 py-2">
                      <span className="font-medium">Verified Certificate</span>
                      <span className="text-[#8EF3B8] font-semibold text-[10px]">
                        SHA-256 Sealed
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Value Proposition Split ("Why learn with SikshaLive?") */}
      <section id="why-siksha" className="relative py-16 sm:py-24 overflow-hidden lazy-section">
        <div
          className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/25 blur-[110px]"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036] tracking-[-0.025em] leading-[1.15]">
              Why learn with SikshaLive? More than just online courses
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed max-w-md">
              Built for disciplined outcomes—combining live mentor sessions, problem sets, doubt resolution, and employer-verifiable credentials.
            </p>
            <div>
              <Link href="/courses" className="btn-mint px-6 py-2.5 text-xs sm:text-sm">
                Explore all courses
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {VALUE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.text} delayMs={idx * 55}>
                  <div
                    className="bg-white rounded-xl px-5 py-4 border border-[#E6E8E0] shadow-[0_6px_20px_-10px_rgba(8,64,54,0.06)] flex items-center gap-3.5 hover:border-[#084036]/25 transition"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#F3F2E7] text-[#084036] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-[#084036]">
                      {item.text}
                    </span>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Popular Courses & Promo Mint Banner Inside Contained Warm Cream Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-4">
        <div className="rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0]/80 p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="font-headline font-medium text-2xl sm:text-4xl text-[#084036] tracking-[-0.025em]">
              Our most popular courses
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56]">
              Practical cohorts authored by instructors—designed to help learners build verified skills with confidence.
            </p>
          </div>

          {featuredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white rounded-2xl border border-[#E6E8E0] overflow-hidden shadow-[0_10px_28px_-14px_rgba(8,64,54,0.08)] flex flex-col justify-between group hover:border-[#084036]/30 transition"
                >
                  <div>
                    {/* Visual Thumbnail Area with Floating Top-Right White Tag */}
                    <div className="h-44 bg-gradient-to-br from-[#E7EFEA] via-[#DCE9E2] to-[#C8DFD4] p-4 flex flex-col justify-between relative">
                      <span className="self-end bg-white text-[#084036] text-[10px] font-semibold px-3 py-1 rounded-full shadow-sm">
                        {course.batchTag}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-white/90 text-[#084036] flex items-center justify-center shadow-sm">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="font-headline font-medium text-base text-[#084036] line-clamp-2 group-hover:text-[#147A65] transition-colors">
                        {course.title}
                      </h3>
                      <p className="font-headline font-semibold text-lg text-[#084036]">
                        {course.pricePaise > 0
                          ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                          : "Free Cohort"}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-[#084036]/25 text-xs font-medium text-[#084036] hover:bg-[#084036] hover:text-white transition"
                    >
                      {course.isEnrolled ? "Continue cohort" : "Try for free"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E6E8E0] p-8 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#8EF3B8]/40 text-[#084036] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-headline font-medium text-xl text-[#084036]">
                  New 2026 cohorts opening soon
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5B56]">
                  Create your free student profile now to get notified the moment faculty publish new live batches.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link href="/register" className="btn-forest px-6 py-2.5 text-xs">
                  Register free
                </Link>
                <Link href="/courses" className="btn-outline-forest px-6 py-2.5 text-xs">
                  Browse catalog
                </Link>
              </div>
            </div>
          )}

          {/* 6. Full-Width Bright Mint Promo Banner */}
          <div className="rounded-2xl bg-[#8EF3B8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <h3 className="font-headline font-medium text-xl sm:text-2xl text-[#084036] tracking-tight max-w-md">
              All-access live cohorts, Daily Practice Problems &amp; verified certificates
            </h3>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/courses" className="btn-forest px-6 py-2.5 text-xs sm:text-sm">
                Browse now
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full border border-[#084036] text-[#084036] hover:bg-[#084036]/10 px-6 py-2.5 text-xs sm:text-sm font-medium transition"
              >
                Learn more
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Interactive Career / Learning Tracks Carousel */}
      <LandingTracksCarousel />

      {/* 8. Social Proof & Outcomes Review Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full space-y-10 lazy-section">
        <ScrollReveal>
          <div className="text-center max-w-lg mx-auto space-y-2.5">
            <h2 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036] tracking-[-0.025em]">
              Rated excellent by cohort scholars
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56]">
              Praised for structured clarity, live mentorship responsiveness, and employer-verifiable credentials.
            </p>
          </div>
        </ScrollReveal>

        <div className="bg-white rounded-3xl border border-[#E6E8E0] shadow-[0_14px_40px_-14px_rgba(8,64,54,0.08)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Mint Rating Box */}
          <div className="lg:col-span-4 rounded-2xl bg-[#8EF3B8] p-6 text-center space-y-3">
            <span className="font-headline font-semibold text-lg text-[#084036] block">
              {reviewShowcase.averageRating !== null
                ? `${reviewShowcase.averageRating} / 5.0 Rated`
                : "Verified Outcomes"}
            </span>
            <div className="flex items-center justify-center gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded bg-[#084036] text-white flex items-center justify-center"
                >
                  <Star className="w-4 h-4 fill-current" />
                </div>
              ))}
            </div>
            <p className="text-xs text-[#084036] font-medium">
              {reviewShowcase.totalReviews > 0
                ? `${reviewShowcase.totalReviews} Verified Cohort Review${
                    reviewShowcase.totalReviews === 1 ? "" : "s"
                  }`
                : "Enrollment-Gated Cohort Feedback"}
            </p>
          </div>

          {/* Right Live Database Reviews */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:pl-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E8E0]">
            {reviewShowcase.reviews.map((review, idx) => (
              <div key={review.id} className={`space-y-2.5 ${idx === 1 ? "sm:pl-6 pt-5 sm:pt-0" : ""}`}>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starIdx) => (
                    <div
                      key={starIdx}
                      className={`w-4 h-4 rounded-sm flex items-center justify-center ${
                        starIdx <= review.rating
                          ? "bg-[#084036] text-white"
                          : "bg-[#E6E8E0] text-[#6D7D77]"
                      }`}
                    >
                      <Star className="w-2.5 h-2.5 fill-current" />
                    </div>
                  ))}
                </div>
                <h3 className="font-headline font-semibold text-sm text-[#084036]">
                  {review.title || review.courseTitle}
                </h3>
                <p className="text-xs text-[#4B5B56] leading-relaxed line-clamp-3">
                  {review.comment}
                </p>
                <div className="pt-1">
                  <span className="text-xs font-medium text-[#084036] block">
                    {review.authorName}
                  </span>
                  <Link
                    href={`/courses/${review.courseSlug}`}
                    className="text-[11px] text-[#147A65] hover:underline"
                  >
                    {review.courseTitle} • {review.courseBatchTag}
                  </Link>
                </div>
              </div>
            ))}

            {reviewShowcase.reviews.length < 2 && (
              <div
                className={`space-y-2.5 flex flex-col justify-center ${
                  reviewShowcase.reviews.length === 1 ? "sm:pl-6 pt-5 sm:pt-0" : "sm:col-span-2"
                }`}
              >
                <span className="inline-flex w-fit items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-semibold text-[#147A65]">
                  <ShieldCheck className="w-3 h-3" />
                  <span>100% Verified Cohort Reviews</span>
                </span>
                <h3 className="font-headline font-semibold text-sm text-[#084036]">
                  Only enrolled learners can publish reviews
                </h3>
                <p className="text-xs text-[#4B5B56] leading-relaxed">
                  Every rating shown on SikshaLive comes directly from enrolled scholars inside their cohort workspace—never synthetic or anonymous submissions.
                </p>
                <Link
                  href="/courses"
                  className="text-xs font-semibold text-[#084036] hover:text-[#147A65] inline-flex items-center gap-1 pt-1"
                >
                  <span>Read cohort reviews</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <Link href="/courses" className="btn-forest px-7 py-2.5 text-xs sm:text-sm">
            Explore all cohorts
          </Link>
        </div>
      </section>

      {/* 8.5 Lightweight Learner ID Card Reference Banner (Links to /id-card) */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-4 lazy-section">
        <ScrollReveal>
        <div className="rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Community &amp; Learner Pass</span>
            </span>
            <h2 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036] tracking-[-0.02em] leading-snug">
              Claim your official SikshaLive ID Card
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56] max-w-xl leading-relaxed">
              Personalize your SikshaLive cohort pass or wide community badge with your name, track, and optional photo—ready for instant download in PNG, JPG, WebP, or SVG.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link href="/id-card" className="btn-forest px-6 py-3 text-xs sm:text-sm gap-2">
                <span>Generate ID Card</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/register" className="btn-outline-forest px-5 py-3 text-xs sm:text-sm bg-white/80">
                Create Scholar Account
              </Link>
            </div>
          </div>

          {/* Minimal Miniature Lanyard Pass Teaser */}
          <div className="lg:col-span-5 flex justify-center">
            <Link
              href="/id-card"
              className="group relative flex flex-col items-center w-56 transition-transform duration-200 hover:-translate-y-1"
            >
              {/* Decorative Mini Collar Ribbon */}
              <div className="w-8 h-9 bg-[#084036] border-x-2 border-[#8EF3B8]/80 rounded-t-sm relative flex items-end justify-center">
                <div className="w-5 h-3 rounded-sm bg-[#CBD5E1] -mb-1.5 z-10 shadow-sm" />
              </div>
              <div className="w-full rounded-2xl bg-[#084036] text-white p-4 shadow-[0_18px_40px_-14px_rgba(8,64,54,0.4)] border border-[#1A6354] space-y-3 text-center">
                <div className="w-10 h-1.5 rounded-full bg-[#052E27] mx-auto" />
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-[#8EF3B8]">SikshaLive</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] font-bold">
                    2026
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#115C4E] border-2 border-[#8EF3B8] text-[#8EF3B8] flex items-center justify-center mx-auto font-headline font-bold text-base">
                  SL
                </div>
                <div>
                  <span className="font-headline font-semibold text-sm text-white block">
                    Your Name Here
                  </span>
                  <span className="text-[10px] text-[#C9E5DC]">Cohort Scholar Pass</span>
                </div>
                <div className="rounded-xl bg-[#FAFBF8] text-[#084036] py-1.5 px-2.5 text-[10px] font-semibold group-hover:bg-[#8EF3B8] transition">
                  Customize &amp; Download &rarr;
                </div>
              </div>
            </Link>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* 8.75 Global Scholar Leaderboard (All Cohorts Combined + Switchable Per-Cohort) */}
      <section id="leaderboard" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-4 lazy-section">
        <ScrollReveal>
          <LeaderboardBoard
            initialSnapshot={leaderboardSnapshot}
            showFullLink
            showCohortFilter
            compact
            heading="Global Scholar Leaderboard — All Cohorts Combined"
            subtext="Combines active learner progress across every published cohort. Switch tabs below anytime to inspect individual cohort standings."
          />
        </ScrollReveal>
      </section>

      {/* 9. Interactive FAQ Section */}
      <LandingFaqAccordion />

      {/* 10. Final Dark Forest CTA + Sweeping Mint Wave + 5-Column Footer */}
      <footer className="bg-[#084036] text-white relative overflow-hidden mt-auto">
        {/* Final CTA Block */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8 text-center space-y-5 relative z-10">
          <h2 className="font-headline font-medium text-3xl sm:text-5xl tracking-[-0.025em] text-white">
            Start your journey
          </h2>
          <p className="text-xs sm:text-sm text-[#C9E5DC] max-w-md mx-auto leading-relaxed">
            Build skills that matter with flexible, mentor-led online cohorts and verified digital credentials.
          </p>
          <div className="pt-1">
            <Link
              href={session ? "/dashboard" : "/register"}
              className="inline-flex items-center justify-center rounded-full bg-white text-[#084036] hover:bg-[#8EF3B8] font-semibold text-xs sm:text-sm px-7 py-3 transition shadow-sm"
            >
              {session ? "Go to Workspace" : "Try for free"}
            </Link>
          </div>
        </div>

        {/* Bold Sweeping Mint Wave Dividing CTA & Footer Links */}
        <div className="w-full overflow-hidden leading-none py-2">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-14 sm:h-20 text-[#8EF3B8]"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-40 35C180 115 360 115 620 55C880 -5 1080 105 1480 45"
              stroke="currentColor"
              strokeWidth="22"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 5-Column Structured Footer */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
            <div className="lg:col-span-2 space-y-4">
              <SikshaLogo variant="dark" size="md" subtitle="Academic Cohorts" />
              <p className="text-xs text-[#C9E5DC] leading-relaxed max-w-xs">
                SikshaLive delivers structured cohort education uniting live masterclasses, Daily Practice Problems, and verifiable credentials.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Platform</h4>
              <ul className="space-y-2 text-xs text-[#C9E5DC]">
                <li><a href="#why-siksha" className="hover:text-[#8EF3B8] transition">About SikshaLive</a></li>
                <li><a href="#tracks" className="hover:text-[#8EF3B8] transition">Learning Tracks</a></li>
                <li><Link href="/id-card" className="hover:text-[#8EF3B8] transition">Scholar ID Card</Link></li>
                <li><Link href="/masterclasses" className="hover:text-[#8EF3B8] transition">Sunday Masterclasses</Link></li>
                <li><Link href="/first-year" className="hover:text-[#8EF3B8] transition">1st-Year Starter Hub</Link></li>
                <li><Link href="/ambassadors" className="hover:text-[#8EF3B8] transition">Campus Ambassador Program</Link></li>
                <li><Link href="/leaderboard" className="hover:text-[#8EF3B8] transition">Scholar Leaderboard</Link></li>
                <li><Link href="/register" className="hover:text-[#8EF3B8] transition">Create Account</Link></li>
                <li><Link href="/login" className="hover:text-[#8EF3B8] transition">Student Sign In</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Courses</h4>
              <ul className="space-y-2 text-xs text-[#C9E5DC]">
                <li><Link href="/courses" className="hover:text-[#8EF3B8] transition">Browse Courses</Link></li>
                <li><Link href="/courses?mode=TEAMS_ONLY" className="hover:text-[#8EF3B8] transition">Teams Live Cohorts</Link></li>
                <li><Link href="/courses?mode=RECORDED_AND_LIVE" className="hover:text-[#8EF3B8] transition">Hybrid Programs</Link></li>
                <li><Link href="/dashboard" className="hover:text-[#8EF3B8] transition">Learner Dashboard</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Trust &amp; Support</h4>
              <ul className="space-y-2 text-xs text-[#C9E5DC]">
                <li><Link href="/verify" className="hover:text-[#8EF3B8] transition">Verify Certificate</Link></li>
                <li><Link href="/contact" className="hover:text-[#8EF3B8] transition">Contact &amp; Feedback</Link></li>
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-[#8EF3B8] transition">
                    Support: {SUPPORT_EMAIL}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${OFFICIAL_EMAIL}`} className="hover:text-[#8EF3B8] transition">
                    Official: {OFFICIAL_EMAIL}
                  </a>
                </li>
                <li><a href="#faq" className="hover:text-[#8EF3B8] transition">Help &amp; FAQs</a></li>
                <li>
                  <a
                    href="https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE.git"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#8EF3B8] transition"
                  >
                    Open Source Repo
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C9E5DC]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
              <span>&copy; SikshaLive {new Date().getFullYear()} • All rights reserved.</span>
              <span className="text-white/25 hidden sm:inline">&bull;</span>
              <Link href="/privacy" className="hover:text-[#8EF3B8] transition">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-[#8EF3B8] transition">Terms of Use</Link>
              <Link href="/refund-policy" className="hover:text-[#8EF3B8] transition">Refund Policy</Link>
            </div>

            <div className="inline-flex items-center gap-2 bg-white text-[#084036] px-3.5 py-1.5 rounded-lg text-[11px] font-semibold shadow-sm shrink-0">
              <Award className="w-3.5 h-3.5 text-[#084036]" />
              <span>
                {process.env.NEXT_PUBLIC_UDYAM_REG_NO
                  ? `MSME Udyam (${process.env.NEXT_PUBLIC_UDYAM_REG_NO}) • SHA-256 Verified`
                  : "MSME (Udyam) Registered • SHA-256 Verified"}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
