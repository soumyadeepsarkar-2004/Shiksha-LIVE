/**
 * @module src/services/leaderboard.service.ts
 * @description Free-tier Zero-Extra-Storage Community Leaderboard engine.
 * Aggregates learner XP dynamically from existing indexed tables (LessonProgress,
 * QuizAttempt, Certificate, LiveAttendance, StudyCheckIn) across All Content or per Cohort,
 * cached on the server with 5-minute TTL.
 */
import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { logStructuredEvent } from "@/lib/logger";

export interface LeaderboardCohortOption {
  id: string;
  title: string;
  batchTag: string;
}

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
  referralsCount?: number;
  badgeTier: "Grand Scholar" | "Cohort Champion" | "Rising Builder" | "Active Learner";
}

export interface LeaderboardSnapshot {
  updatedAt: string;
  scopeCourseId: string | null;
  scopeTitle: string;
  cohorts: LeaderboardCohortOption[];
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
  referralJoined: 50,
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

async function computeRawLeaderboardRows(courseId: string | null): Promise<{
  updatedAt: string;
  scopeCourseId: string | null;
  scopeTitle: string;
  cohorts: LeaderboardCohortOption[];
  rows: Omit<LeaderboardEntry, "displayName" | "initials">[];
  rawNames: Record<string, string>;
}> {
  const publishedCohorts = await prisma.course.findMany({
    where: { isPublished: true },
    select: { id: true, title: true, batchTag: true },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  const activeCohort = courseId
    ? publishedCohorts.find((c) => c.id === courseId) || null
    : null;
  const scopedCourseId = activeCohort ? activeCohort.id : null;

  // When scoped to a specific cohort, rank enrolled students cleanly
  const students = scopedCourseId
    ? await prisma.user.findMany({
        where: {
          role: "STUDENT",
          enrollments: { some: { courseId: scopedCourseId } },
        },
        select: {
          id: true,
          fullName: true,
          headline: true,
          isPublicProfile: true,
          createdAt: true,
        },
      })
    : await prisma.user.findMany({
        where: { role: "STUDENT" },
        select: {
          id: true,
          fullName: true,
          headline: true,
          isPublicProfile: true,
          createdAt: true,
        },
      });

  const studentIds = students.map((s) => s.id);

  if (studentIds.length === 0) {
    return {
      updatedAt: new Date().toISOString(),
      scopeCourseId: scopedCourseId,
      scopeTitle: activeCohort ? `${activeCohort.batchTag} • ${activeCohort.title}` : "All Content (Platform-Wide)",
      cohorts: publishedCohorts,
      rows: [],
      rawNames: {},
    };
  }

  // Execute aggregations sequentially so serverless connection_limit=5 pools
  // are never saturated during Neon cold starts or concurrent SSR renders.
  const lessonGroups = await prisma.lessonProgress.groupBy({
    by: ["userId"],
    where: {
      userId: { in: studentIds },
      isCompleted: true,
      ...(scopedCourseId
        ? { lessonItem: { module: { courseId: scopedCourseId } } }
        : {}),
    },
    _count: { _all: true },
  });
  const quizGroups = await prisma.quizAttempt.groupBy({
    by: ["userId"],
    where: {
      userId: { in: studentIds },
      passed: true,
      ...(scopedCourseId ? { quiz: { courseId: scopedCourseId } } : {}),
    },
    _count: { _all: true },
  });
  const certGroups = await prisma.certificate.groupBy({
    by: ["userId"],
    where: {
      userId: { in: studentIds },
      ...(scopedCourseId ? { courseId: scopedCourseId } : {}),
    },
    _count: { _all: true },
  });
  const liveGroups = await prisma.liveAttendance.groupBy({
    by: ["userId"],
    where: {
      userId: { in: studentIds },
      ...(scopedCourseId ? { courseId: scopedCourseId } : {}),
    },
    _count: { _all: true },
  });
  const checkInGroups = await prisma.studyCheckIn.groupBy({
    by: ["userId"],
    where: { userId: { in: studentIds } },
    _count: { _all: true },
  });
  const referralGroups = !scopedCourseId
    ? await prisma.user.groupBy({
        by: ["referredById"],
        where: { referredById: { in: studentIds } },
        _count: { _all: true },
      })
    : [];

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
  const referralsMap = new Map<string, number>();
  for (const r of referralGroups) {
    if (r.referredById) referralsMap.set(r.referredById, r._count._all);
  }

  const scored = students
    .map((user) => {
      const lessonsCompleted = lessonsMap.get(user.id) ?? 0;
      const passedQuizzes = quizzesMap.get(user.id) ?? 0;
      const certificatesCount = certsMap.get(user.id) ?? 0;
      const liveSessionsCount = liveMap.get(user.id) ?? 0;
      const studyDaysCount = checkInsMap.get(user.id) ?? 0;
      const referralsCount = referralsMap.get(user.id) ?? 0;

      const xp =
        lessonsCompleted * XP_WEIGHTS.lessonCompleted +
        passedQuizzes * XP_WEIGHTS.quizPassed +
        certificatesCount * XP_WEIGHTS.certificateEarned +
        liveSessionsCount * XP_WEIGHTS.liveAttended +
        studyDaysCount * XP_WEIGHTS.studyCheckIn +
        referralsCount * XP_WEIGHTS.referralJoined;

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
        referralsCount,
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
      referralsCount: item.referralsCount,
      badgeTier: item.badgeTier,
    };
  });

  return {
    updatedAt: new Date().toISOString(),
    scopeCourseId: scopedCourseId,
    scopeTitle: activeCohort
      ? `${activeCohort.batchTag} • ${activeCohort.title}`
      : "All Content (Platform-Wide)",
    cohorts: publishedCohorts,
    rows,
    rawNames,
  };
}

async function computeRawLeaderboardWithRetry(courseId: string | null) {
  try {
    return await computeRawLeaderboardRows(courseId);
  } catch (err: any) {
    const code = err?.code || "";
    if (code === "P1001" || code === "P2024") {
      await new Promise((r) => setTimeout(r, 350));
      try {
        return await computeRawLeaderboardRows(courseId);
      } catch (retryErr: any) {
        logStructuredEvent("warn", "LEADERBOARD_DEGRADED", {
          code: retryErr?.code || code,
          message: String(retryErr?.message || "").slice(0, 200),
        });
        return {
          updatedAt: new Date().toISOString(),
          scopeCourseId: courseId,
          scopeTitle: "All Content (Platform-Wide)",
          cohorts: [],
          rows: [],
          rawNames: {},
        };
      }
    }
    throw err;
  }
}

const getCachedRawLeaderboard = unstable_cache(
  async (scopeKey: string) =>
    computeRawLeaderboardWithRetry(scopeKey === "ALL" ? null : scopeKey),
  ["siksha-scholar-leaderboard-v4"],
  { revalidate: 300, tags: ["leaderboard"] }
);

/**
 * Returns privacy-safe top N leaderboard scholars across All Content or a specific Cohort.
 * Falls back cleanly outside Next.js HTTP/cache runtime (e.g., unit test scripts).
 */
export async function getLeaderboardSnapshot(options?: {
  limit?: number;
  viewerUserId?: string;
  courseId?: string | null;
}): Promise<LeaderboardSnapshot> {
  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 50);
  const viewerUserId = options?.viewerUserId;
  const rawCourseId = options?.courseId?.trim() || null;
  const scopeKey = rawCourseId && rawCourseId !== "ALL" ? rawCourseId : "ALL";

  let rawData: Awaited<ReturnType<typeof computeRawLeaderboardRows>>;
  try {
    rawData = await getCachedRawLeaderboard(scopeKey);
  } catch {
    rawData = await computeRawLeaderboardWithRetry(scopeKey === "ALL" ? null : scopeKey);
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
    scopeCourseId: rawData.scopeCourseId,
    scopeTitle: rawData.scopeTitle,
    cohorts: rawData.cohorts,
    totalScholars: rawData.rows.length,
    entries,
    viewerEntry: viewerRow ? formatEntry(viewerRow) : null,
  };
}
