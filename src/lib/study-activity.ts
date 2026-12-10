/**
 * @module src/lib/study-activity.ts
 * @description Server-side idempotent daily study check-in persistence so first-day logins
 * and live session joins count immediately toward verified streaks.
 */
import prisma from "@/lib/prisma";
import { toCalendarDateKey } from "@/lib/streak";
import { logStructuredEvent } from "@/lib/logger";

export async function recordDailyStudyCheckIn(
  userId: string,
  source: "LOGIN" | "REGISTER" | "DASHBOARD" | "ATTENDANCE" = "DASHBOARD",
  now: Date = new Date()
): Promise<void> {
  try {
    const dateKey = toCalendarDateKey(now, "Asia/Kolkata");
    await prisma.studyCheckIn.upsert({
      where: {
        userId_dateKey: { userId, dateKey },
      },
      update: {},
      create: {
        userId,
        dateKey,
        source,
      },
    });
  } catch (err) {
    logStructuredEvent("warn", "STUDY_CHECKIN_SKIPPED", {
      source,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
