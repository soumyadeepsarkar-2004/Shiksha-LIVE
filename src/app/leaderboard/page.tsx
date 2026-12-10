/**
 * @module src/app/leaderboard/page.tsx
 * @description Public & Authenticated Top 25 Global (All-Cohorts) & Per-Cohort Activity Leaderboard.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getLeaderboardSnapshot } from "@/services/leaderboard.service";
import SikshaLogo from "@/components/brand/SikshaLogo";
import LeaderboardBoard from "@/components/leaderboard/LeaderboardBoard";
import { ArrowLeft, Sparkles, Database, Trophy, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Scholar Activity Leaderboard | SikshaLive",
  description:
    "Live cohort scholar rankings computed from verified lessons, live Teams attendance, assessments, study streaks, and earned certificates.",
};

export default async function PublicLeaderboardPage({
  searchParams,
}: {
  searchParams?: { courseId?: string };
}) {
  const session = await getCurrentSession();
  const snapshot = await getLeaderboardSnapshot({
    limit: 25,
    viewerUserId: session?.sub,
    courseId: searchParams?.courseId || null,
  });

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <SikshaLogo variant="light" size="md" subtitle="Scholar Standings" />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session ? "/dashboard" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{session ? "Back to Dashboard" : "Back to Home"}</span>
              <span className="sm:hidden">{session ? "Dashboard" : "Home"}</span>
            </Link>
            <Link href="/courses" className="btn-forest px-3.5 sm:px-4 py-2 text-xs whitespace-nowrap">
              Explore Courses
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>All Cohorts &amp; Per-Cohort Standings</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-headline font-semibold tracking-tight">
              Earn XP across every cohort milestone
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
              View combined global rankings across all SikshaLive content or switch directly to any specific cohort leaderboard below.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E8E0] px-4 py-3 text-xs space-y-1 shrink-0 max-w-xs">
            <div className="font-semibold text-[#084036] flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#147A65]" />
              <span>Privacy &amp; Lightweight Architecture</span>
            </div>
            <p className="text-[11px] text-[#4B5B56] leading-relaxed">
              Rankings aggregate existing activity rows dynamically with 5-minute caching—zero bloat, with private profiles safely anonymized.
            </p>
          </div>
        </div>

        {/* Weekly Campus Sprint Challenge Banner */}
        <div className="rounded-3xl bg-[#084036] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-bold uppercase tracking-wider">
                <Trophy className="w-3 h-3" />
                <span>Weekly Campus Sprint</span>
              </span>
              <span className="text-[11px] text-[#C9E5DC]">
                1st-Year College Challenge • +50 XP per Classmate Invite
              </span>
            </div>
            <p className="text-sm sm:text-base font-headline font-semibold text-white">
              Invite your batchmates, climb the Top 10, and unlock scholarship coupons
            </p>
            <p className="text-xs text-[#C9E5DC] leading-relaxed">
              Every verified classmate who signs up via your Campus Invite link boosts your score by +50 XP alongside your daily study streak and quiz completions.
            </p>
          </div>
          <Link
            href={session ? "/dashboard#referral" : "/register"}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#8EF3B8] text-[#084036] text-xs font-semibold hover:bg-[#7CE4A8] transition shrink-0 whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{session ? "Get My Invite Link" : "Join Sprint Free"}</span>
          </Link>
        </div>

        <LeaderboardBoard initialSnapshot={snapshot} showCohortFilter />
      </main>
    </div>
  );
}
