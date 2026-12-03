/**
 * @module src/components/leaderboard/LeaderboardBoard.tsx
 * @description Engaged Cohort XP Leaderboard rendered cleanly from zero-extra-storage server aggregates.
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
} from "lucide-react";

interface LeaderboardBoardProps {
  initialSnapshot: LeaderboardSnapshot;
  showFullLink?: boolean;
  compact?: boolean;
}

export default function LeaderboardBoard({
  initialSnapshot,
  showFullLink = false,
  compact = false,
}: LeaderboardBoardProps) {
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot>(initialSnapshot);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const limit = Math.max(snapshot.entries.length, 10);
      const res = await fetch(`/api/leaderboard?limit=${limit}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setSnapshot(json.data);
      }
    } catch {
      // Retain existing standings silently on offline hiccup
    } finally {
      setRefreshing(false);
    }
  };

  const viewer = snapshot.viewerEntry;
  const nextAbove =
    viewer && viewer.rank > 1
      ? snapshot.entries.find((e) => e.rank === viewer.rank - 1)
      : undefined;
  const xpGap = nextAbove ? Math.max(1, nextAbove.xp - viewer!.xp + 1) : 0;

  return (
    <div className="bg-white rounded-3xl border border-[#E6E8E0] shadow-[0_14px_40px_-14px_rgba(8,64,54,0.08)] overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 sm:px-7 py-5 bg-[#FAFBF8] border-b border-[#E6E8E0] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8EF3B8]/60 text-[#084036] text-[10px] font-semibold uppercase tracking-wider">
              <Trophy className="w-3 h-3" />
              <span>Scholar Standings</span>
            </span>
            <span className="text-[11px] text-[#6D7D77]">
              {snapshot.totalScholars} active scholars • Zero-bloat live XP
            </span>
          </div>
          <h2 className="text-xl font-headline font-semibold text-[#084036] tracking-tight">
            Cohort Activity Leaderboard
          </h2>
          <p className="text-xs text-[#4B5B56]">
            Earn XP automatically from completed lessons (+20), live sessions (+35), daily streaks (+15), quizzes (+100), and certificates (+150).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-outline-forest px-3.5 py-2 text-xs gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
          {showFullLink && (
            <Link href="/leaderboard" className="btn-forest px-4 py-2 text-xs gap-1.5">
              <span>Full Standings</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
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
                <span>Your Standing: {viewer.displayName}</span>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[#8EF3B8] text-[10px]">
                  {viewer.badgeTier}
                </span>
              </div>
              <p className="text-[11px] text-[#C9E5DC]">
                {viewer.xp.toLocaleString()} XP total • {viewer.lessonsCompleted} lessons • {viewer.studyDaysCount} study days
              </p>
            </div>
          </div>

          <div className="text-[11px] font-semibold text-[#8EF3B8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {viewer.rank === 1 ? (
              <span>Leading the entire SikshaLive cohort!</span>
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
      <div className="divide-y divide-[#E6E8E0]">
        {snapshot.entries.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#6D7D77] mx-auto" />
            <p className="text-sm font-semibold text-[#084036]">No ranked activity recorded yet</p>
            <p className="text-xs text-[#4B5B56]">
              Complete a lesson or log today&apos;s study check-in to claim #1 on the board!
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
