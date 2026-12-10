/**
 * @module src/components/leaderboard/LeaderboardBoard.tsx
 * @description Global All-Cohort & Per-Cohort Scholar Leaderboard rendered cleanly from zero-extra-storage aggregates.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import type { LeaderboardSnapshot } from "@/services/leaderboard.service";
import {
  Trophy,
  Flame,
  Award,
  BookOpen,
  Radio,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  Shield,
  Layers,
  Users,
} from "lucide-react";

interface LeaderboardBoardProps {
  initialSnapshot: LeaderboardSnapshot;
  showFullLink?: boolean;
  showCohortFilter?: boolean;
  compact?: boolean;
  heading?: string;
  subtext?: string;
}

export default function LeaderboardBoard({
  initialSnapshot,
  showFullLink = false,
  showCohortFilter = true,
  compact = false,
  heading,
  subtext,
}: LeaderboardBoardProps) {
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot>(initialSnapshot);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialSnapshot.scopeCourseId || "ALL"
  );
  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadScope = async (courseIdValue: string) => {
    setSelectedCourseId(courseIdValue);
    setLoading(true);
    setSyncError(null);
    try {
      const limit = Math.max(snapshot.entries.length, compact ? 5 : 15);
      const q =
        courseIdValue && courseIdValue !== "ALL"
          ? `&courseId=${encodeURIComponent(courseIdValue)}`
          : "";
      const res = await fetch(`/api/leaderboard?limit=${limit}${q}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setSnapshot(json.data);
      } else {
        setSyncError("Could not refresh leaderboard right now.");
      }
    } catch {
      setSyncError("Connection interrupted — showing cached standings.");
    } finally {
      setLoading(false);
    }
  };

  const viewer = snapshot.viewerEntry;
  const nextAbove =
    viewer && viewer.rank > 1
      ? snapshot.entries.find((e) => e.rank === viewer.rank - 1)
      : undefined;
  const xpGap = nextAbove ? Math.max(1, nextAbove.xp - viewer!.xp + 1) : 0;

  const isGlobal = !snapshot.scopeCourseId;
  const resolvedHeading =
    heading ||
    (isGlobal
      ? "Global Scholar Leaderboard (All Cohorts)"
      : `${snapshot.scopeTitle} Leaderboard`);
  const resolvedSubtext =
    subtext ||
    "Earn XP from completed lessons (+20), live Teams sessions (+35), daily streaks (+15), classmate referrals (+50), passed quizzes (+100), and verified certificates (+150).";

  return (
    <div className="bg-white rounded-3xl border border-[#E6E8E0] shadow-[0_14px_40px_-14px_rgba(8,64,54,0.08)] overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 sm:px-7 py-5 bg-[#FAFBF8] border-b border-[#E6E8E0] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8EF3B8]/60 text-[#084036] text-[10px] font-semibold uppercase tracking-wider">
                <Trophy className="w-3 h-3" />
                <span>{isGlobal ? "All Cohorts Combined" : "Cohort-Specific"}</span>
              </span>
              <span className="text-[11px] text-[#6D7D77]">
                {snapshot.totalScholars} active scholars • Zero-bloat live XP
              </span>
            </div>
            <h2 className="text-xl font-headline font-semibold text-[#084036] tracking-tight">
              {resolvedHeading}
            </h2>
            <p className="text-xs text-[#4B5B56]">{resolvedSubtext}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadScope(selectedCourseId)}
              disabled={loading}
              className="btn-outline-forest px-3.5 py-2 text-xs gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Syncing..." : "Refresh"}</span>
            </button>
            {showFullLink && (
              <Link
                href={
                  selectedCourseId !== "ALL"
                    ? `/leaderboard?courseId=${encodeURIComponent(selectedCourseId)}`
                    : "/leaderboard"
                }
                className="btn-forest px-4 py-2 text-xs gap-1.5"
              >
                <span>All &amp; Cohort Boards</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* All-Cohorts vs Separate Per-Cohort Switcher */}
        {showCohortFilter && snapshot.cohorts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5B56] shrink-0 mr-1">
              <Layers className="w-3.5 h-3.5 text-[#147A65]" />
              <span>Scope:</span>
            </span>
            <button
              type="button"
              onClick={() => loadScope("ALL")}
              disabled={loading}
              className={`px-3.5 py-2 sm:py-1.5 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-medium border transition ${
                selectedCourseId === "ALL"
                  ? "bg-[#084036] text-[#8EF3B8] border-[#084036]"
                  : "bg-white text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
              }`}
            >
              All Cohorts (Global)
            </button>
            {snapshot.cohorts.map((cohort) => (
              <button
                key={cohort.id}
                type="button"
                onClick={() => loadScope(cohort.id)}
                disabled={loading}
                className={`px-3.5 py-2 sm:py-1.5 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-medium border transition text-left ${
                  selectedCourseId === cohort.id
                    ? "bg-[#084036] text-[#8EF3B8] border-[#084036]"
                    : "bg-white text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
                }`}
              >
                {cohort.batchTag} — {cohort.title}
              </button>
            ))}
          </div>
        )}
        {syncError && (
          <p className="text-[11px] font-medium text-amber-700">{syncError}</p>
        )}
      </div>

      {/* Viewer Personal Rank Banner */}
      {viewer && (
        <div className="px-5 sm:px-7 py-3.5 bg-[#084036] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8EF3B8] text-[#084036] font-headline font-bold text-sm flex items-center justify-center shrink-0">
              #{viewer.rank}
            </div>
            <div>
              <div className="text-xs font-semibold flex items-center gap-1.5">
                <span>
                  {isGlobal ? "Your Global Rank" : "Your Cohort Rank"}: {viewer.displayName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[#8EF3B8] text-[10px]">
                  {viewer.badgeTier}
                </span>
              </div>
              <p className="text-[11px] text-[#C9E5DC]">
                {viewer.xp.toLocaleString()} XP • {viewer.lessonsCompleted} lessons • {viewer.studyDaysCount} study days
              </p>
            </div>
          </div>

          <div className="text-[11px] font-semibold text-[#8EF3B8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {viewer.rank === 1 ? (
              <span>Leading {isGlobal ? "across all cohorts" : "this cohort"}!</span>
            ) : nextAbove ? (
              <span>
                +{xpGap} XP to overtake #{nextAbove.rank}
              </span>
            ) : (
              <span>Keep completing lessons &amp; daily check-ins to climb!</span>
            )}
          </div>
        </div>
      )}

      {/* Ranked Scholars List */}
      <div className={`divide-y divide-[#E6E8E0] transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}>
        {snapshot.entries.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#6D7D77] mx-auto" />
            <p className="text-sm font-semibold text-[#084036]">
              {isGlobal ? "No ranked activity recorded yet" : "No enrolled scholar activity in this cohort yet"}
            </p>
            <p className="text-xs text-[#4B5B56]">
              Enroll and complete a lesson or live class check-in to claim #1!
            </p>
          </div>
        ) : (
          snapshot.entries.map((entry) => {
            const isTop1 = entry.rank === 1;
            const isTop2 = entry.rank === 2;
            const isTop3 = entry.rank === 3;
            const isSelf = viewer?.userId === entry.userId;

            const rankBadgeClass = isTop1
              ? "bg-[#F5C451] text-[#084036] border-[#E0AD34]"
              : isTop2
              ? "bg-[#E2E8F0] text-[#084036] border-[#CBD5E1]"
              : isTop3
              ? "bg-[#E8B88A] text-[#084036] border-[#D49D6A]"
              : "bg-[#F3F2E7] text-[#4B5B56] border-[#E6E8E0]";

            return (
              <div
                key={entry.userId}
                className={`px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isSelf ? "bg-[#E7FCEB]/45" : "hover:bg-[#FAFBF8]"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${rankBadgeClass}`}
                  >
                    #{entry.rank}
                  </div>

                  <div className="w-9 h-9 rounded-full bg-[#084036] text-[#8EF3B8] font-headline font-semibold text-xs flex items-center justify-center shrink-0">
                    {entry.initials}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {entry.isPublicProfile ? (
                        <Link
                          href={`/scholar/${entry.userId}`}
                          className="text-sm font-semibold text-[#084036] hover:text-[#147A65] hover:underline truncate"
                        >
                          {entry.displayName}
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold text-[#084036] inline-flex items-center gap-1 truncate">
                          <span>{entry.displayName}</span>
                          <Shield className="w-3 h-3 text-[#6D7D77]" aria-label="Privacy masked" />
                        </span>
                      )}

                      {isSelf && (
                        <span className="px-2 py-0.5 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-semibold">
                          You
                        </span>
                      )}

                      <span className="px-2 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-medium text-[#4B5B56]">
                        {entry.badgeTier}
                      </span>
                    </div>

                    {!compact && (
                      <p className="text-[11px] text-[#6D7D77] truncate">{entry.headline}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-11 sm:pl-0">
                  <div className="flex items-center gap-2.5 text-[11px] text-[#4B5B56]">
                    <span className="inline-flex items-center gap-1" title="Lessons completed">
                      <BookOpen className="w-3 h-3 text-[#147A65]" />
                      {entry.lessonsCompleted}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Live classes attended">
                      <Radio className="w-3 h-3 text-[#147A65]" />
                      {entry.liveSessionsCount}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Study days checked in">
                      <Flame className="w-3 h-3 text-amber-600" />
                      {entry.studyDaysCount}d
                    </span>
                    <span className="inline-flex items-center gap-1" title="Verified certificates">
                      <Award className="w-3 h-3 text-[#084036]" />
                      {entry.certificatesCount}
                    </span>
                    {(entry.referralsCount ?? 0) > 0 && (
                      <span
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] font-semibold"
                        title="Classmates invited (+50 XP each)"
                      >
                        <Users className="w-3 h-3 text-[#147A65]" />
                        {entry.referralsCount}
                      </span>
                    )}
                  </div>

                  <div className="px-3 py-1 rounded-full bg-[#084036] text-[#8EF3B8] font-headline font-bold text-xs min-w-[76px] text-center">
                    {entry.xp.toLocaleString()} XP
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
