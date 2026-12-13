/**
 * @module src/app/first-year/page.tsx
 * @description 1st-Year College Student Starter Hub — conversion landing page for YouTube, Shorts, Reels, and Campus CR links.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import SikshaLogo from "@/components/brand/SikshaLogo";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  IdCard,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "1st-Year College Starter Hub — Free Playlists, Quizzes & Scholar Pass | SikshaLive",
  description:
    "Built for 1st-year college students: turn YouTube lectures into structured practice quizzes, weekly live masterclasses, leaderboard sprints, and MSME Udyam verified certificates.",
};

export default async function FirstYearHubPage() {
  const [session, courses] = await Promise.all([
    getCurrentSession(),
    getCatalogCourses(),
  ]);

  const topCourses = courses.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <SikshaLogo variant="light" size="md" subtitle="1st-Year College Hub" />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session ? "/dashboard" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{session ? "Dashboard" : "Home"}</span>
              <span className="sm:hidden">{session ? "Dashboard" : "Home"}</span>
            </Link>
            <Link
              href={session ? "/dashboard" : "/register"}
              className="btn-forest px-3.5 sm:px-4 py-2 text-xs whitespace-nowrap"
            >
              {session ? "Go to Dashboard" : "Join Free"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Hero */}
        <section className="rounded-3xl bg-[#084036] text-white p-7 sm:p-10 space-y-5 shadow-[0_24px_60px_-16px_rgba(8,64,54,0.3)]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>For 1st-Year College Freshers &amp; Semester Builders</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-semibold tracking-tight max-w-3xl leading-tight">
            Watch Lectures Free on YouTube. Master Exams &amp; Earn Verified Proof on SikshaLive.
          </h1>
          <p className="text-sm sm:text-base text-[#C9E5DC] max-w-2xl leading-relaxed">
            Stop drowning in scattered playlists before semester exams. Follow structured modules, test yourself with chapter quizzes, join Sunday live doubt marathons, and build a verifiable academic portfolio from Semester 1.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/courses" className="btn-mint px-5 py-3 text-xs font-semibold gap-1.5">
              <span>Start Free Cohort</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/masterclasses"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold transition"
            >
              <Calendar className="w-4 h-4 text-[#8EF3B8]" />
              <span>Sunday Live Masterclasses</span>
            </Link>
            <Link
              href="/id-card"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold transition"
            >
              <IdCard className="w-4 h-4 text-[#8EF3B8]" />
              <span>Claim Scholar Pass</span>
            </Link>
          </div>
        </section>

        {/* 4-Step Student Growth Loop */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/courses"
            className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2 hover:border-[#084036]/40 transition shadow-sm"
          >
            <BookOpen className="w-6 h-6 text-[#147A65]" />
            <h2 className="text-sm font-headline font-semibold">1. Structured Modules &amp; Quizzes</h2>
            <p className="text-xs text-[#4B5B56]">
              Convert video playlists into trackable weekly progress, topic MCQs, and AI Study Copilot help.
            </p>
          </Link>
          <Link
            href="/id-card"
            className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2 hover:border-[#084036]/40 transition shadow-sm"
          >
            <IdCard className="w-6 h-6 text-[#147A65]" />
            <h2 className="text-sm font-headline font-semibold">2. Day-1 Scholar ID Card</h2>
            <p className="text-xs text-[#4B5B56]">
              Download your verified student card in PNG/SVG and showcase your cohort status on LinkedIn &amp; X.
            </p>
          </Link>
          <Link
            href="/leaderboard"
            className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2 hover:border-[#084036]/40 transition shadow-sm"
          >
            <Trophy className="w-6 h-6 text-[#147A65]" />
            <h2 className="text-sm font-headline font-semibold">3. Weekly Campus Sprint (+50 XP)</h2>
            <p className="text-xs text-[#4B5B56]">
              Invite classmates from your Dashboard link to boost XP and unlock scholarship coupons.
            </p>
          </Link>
          <Link
            href="/ambassadors"
            className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2 hover:border-[#084036]/40 transition shadow-sm"
          >
            <Users className="w-6 h-6 text-[#147A65]" />
            <h2 className="text-sm font-headline font-semibold">4. Campus CR Leadership</h2>
            <p className="text-xs text-[#4B5B56]">
              Become your branch Class Partner for Pro batch coupons and MSME-registered certificates.
            </p>
          </Link>
        </section>

        {/* Active Starter Cohorts */}
        {topCourses.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-headline font-semibold">Active Cohorts for 1st-Year Learners</h2>
              <Link href="/courses" className="text-xs font-semibold text-[#147A65] hover:underline whitespace-nowrap shrink-0">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {topCourses.map((c) => (
                <Link
                  key={c.id}
                  href={`/courses/${c.slug}`}
                  className="bg-white rounded-3xl border border-[#E6E8E0] overflow-hidden hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full bg-[#E7EFEA] border-b border-[#E6E8E0] overflow-hidden">
                      <img
                        src={resolveCourseCoverUrl(c)}
                        alt={c.title}
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 pb-3 space-y-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-semibold text-[#084036]">
                        {c.batchTag}
                      </span>
                      <h3 className="text-base font-headline font-semibold text-[#084036]">
                        {c.title}
                      </h3>
                      <p className="text-xs text-[#4B5B56] line-clamp-2">{c.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#E6E8E0] text-xs font-semibold">
                    <span className="text-[#147A65] flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {c.pricePaise > 0
                        ? `₹${(c.pricePaise / 100).toLocaleString("en-IN")}`
                        : "Free Enrollment"}
                    </span>
                    <span>Open Cohort →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
