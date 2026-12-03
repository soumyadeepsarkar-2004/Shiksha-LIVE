/**
 * @module src/services/leaderboard.service.ts
 * @description Free-tier Zero-Extra-Storage Community Leaderboard engine.
 * Aggregates learner XP dynamically from existing indexed tables (LessonProgress,
 * QuizAttempt, Certificate, LiveAttendance, StudyCheckIn) with 5-minute server caching.
 */
import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  initials: string;
  headline: string;
  isPublicProfile: boolean;
  xp: number;
  lessonsCompleted: number;
  passedQuizzes: number;
  certificatesCount: number;
  liveSessionsCount: number;
  studyDaysCount: number;
  badgeTier: "Grand Scholar" | "Cohort Champion" | "Rising Builder" | "Active Learner";
}

export interface LeaderboardSnapshot {
  updatedAt: string;
  totalScholars: number;
  entries: LeaderboardEntry[];
  viewerEntry: LeaderboardEntry | null;
}

export const XP_WEIGHTS = {
  lessonCompleted: 20,
  quizPassed: 100,
  certificateEarned: 150,
  liveAttended: 35,
  studyCheckIn: 15,
} as const;

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function anonymizeDisplayName(userId: string): string {
  return `Scholar #${userId.slice(-4).toUpperCase()}`;
}

function resolveBadgeTier(xp: number): LeaderboardEntry["badgeTier"] {
  if (xp >= 500) return "Grand Scholar";
  if (xp >= 220) return "Cohort Champion";
  if (xp >= 80) return "Rising Builder";
  return "Active Learner";
}

async function computeRawLeaderboardRows(): Promise<{
  updatedAt: string;
  rows: Omit<LeaderboardEntry, "displayName" | "initials">[];
  rawNames: Record<string, string>;
}> {
  const [
    lessonGroups,
    quizGroups,
    certGroups,
    liveGroups,
    checkInGroups,
    students,
  ] = await Promise.all([
    prisma.lessonProgress.groupBy({
      by: ["userId"],
      where: { isCompleted: true },
      _count: { _all: true },
    }),
    prisma.quizAttempt.groupBy({
      by: ["userId"],
      where: { passed: true },
      _count: { _all: true },
    }),
    prisma.certificate.groupBy({
      by: ["userId"],
      _count: { _all: true },
    }),
    prisma.liveAttendance.groupBy({
      by: ["userId"],
      _count: { _all: true },
    }),
    prisma.studyCheckIn.groupBy({
      by: ["userId"],
      _count: { _all: true },
    }),
    prisma.user.findMany({
      where: { role: "STUDENT" },
      select: {
        id: true,
        fullName: true,
        headline: true,
        isPublicProfile: true,
        createdAt: true,
      },
    }),
  ]);

  const toMap = (
    groups: Array<{ userId: string; _count: { _all: number } }>
  ): Map<string, number> => {
    const map = new Map<string, number>();
    for (const g of groups) {
      map.set(g.userId, g._count._all);
    }
    return map;
  };

  const lessonsMap = toMap(lessonGroups);
  const quizzesMap = toMap(quizGroups);
  const certsMap = toMap(certGroups);
  const liveMap = toMap(liveGroups);
  const checkInsMap = toMap(checkInGroups);

  const scored = students
    .map((user) => {
      const lessonsCompleted = lessonsMap.get(user.id) ?? 0;
      const passedQuizzes = quizzesMap.get(user.id) ?? 0;
      const certificatesCount = certsMap.get(user.id) ?? 0;
      const liveSessionsCount = liveMap.get(user.id) ?? 0;
      const studyDaysCount = checkInsMap.get(user.id) ?? 0;

      const xp =
        lessonsCompleted * XP_WEIGHTS.lessonCompleted +
        passedQuizzes * XP_WEIGHTS.quizPassed +
        certificatesCount * XP_WEIGHTS.certificateEarned +
        liveSessionsCount * XP_WEIGHTS.liveAttended +
        studyDaysCount * XP_WEIGHTS.studyCheckIn;

      return {
        userId: user.id,
        fullName: user.fullName,
        headline: user.headline?.trim() || "Cohort Scholar",
        isPublicProfile: user.isPublicProfile,
        xp,
        lessonsCompleted,
        passedQuizzes,
        certificatesCount,
        liveSessionsCount,
        studyDaysCount,
        badgeTier: resolveBadgeTier(xp),
        createdAtMs: user.createdAt.getTime(),
      };
    })
    .sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.certificatesCount !== a.certificatesCount) {
        return b.certificatesCount - a.certificatesCount;
      }
      if (b.studyDaysCount !== a.studyDaysCount) {
        return b.studyDaysCount - a.studyDaysCount;
      }
      return a.createdAtMs - b.createdAtMs;
    });

  const rawNames: Record<string, string> = {};
  const rows = scored.map((item, idx) => {
    rawNames[item.userId] = item.fullName;
    return {
      rank: idx + 1,
      userId: item.userId,
      headline: item.headline,
      isPublicProfile: item.isPublicProfile,
      xp: item.xp,
      lessonsCompleted: item.lessonsCompleted,
      passedQuizzes: item.passedQuizzes,
      certificatesCount: item.certificatesCount,
      liveSessionsCount: item.liveSessionsCount,
      studyDaysCount: item.studyDaysCount,
      badgeTier: item.badgeTier,
    };
  });

  return {
    updatedAt: new Date().toISOString(),
    rows,
    rawNames,
  };
}

const getCachedRawLeaderboard = unstable_cache(
  async () => computeRawLeaderboardRows(),
  ["siksha-scholar-leaderboard-v1"],
  { revalidate: 300, tags: ["leaderboard"] }
);

/**
 * Returns privacy-safe top N leaderboard scholars + viewer's exact standing.
 * Falls back cleanly outside Next.js HTTP/cache runtime (e.g., unit test scripts).
 */
export async function getLeaderboardSnapshot(options?: {
  limit?: number;
  viewerUserId?: string;
}): Promise<LeaderboardSnapshot> {
  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 50);
  const viewerUserId = options?.viewerUserId;

  let rawData: Awaited<ReturnType<typeof computeRawLeaderboardRows>>;
  try {
    rawData = await getCachedRawLeaderboard();
  } catch {
    rawData = await computeRawLeaderboardRows();
  }

  const formatEntry = (
    row: Omit<LeaderboardEntry, "displayName" | "initials">
  ): LeaderboardEntry => {
    const isSelf = viewerUserId === row.userId;
    const rawName = rawData.rawNames[row.userId] || "Siksha Scholar";
    const visibleName =
      row.isPublicProfile || isSelf ? rawName : anonymizeDisplayName(row.userId);

    return {
      ...row,
      displayName: visibleName,
      initials: row.isPublicProfile || isSelf ? computeInitials(rawName) : "SL",
    };
  };

  const entries = rawData.rows.slice(0, limit).map(formatEntry);
  const viewerRow = viewerUserId
    ? rawData.rows.find((r) => r.userId === viewerUserId)
    : undefined;

  return {
    updatedAt: rawData.updatedAt,
    totalScholars: rawData.rows.length,
    entries,
    viewerEntry: viewerRow ? formatEntry(viewerRow) : null,
  };
}
