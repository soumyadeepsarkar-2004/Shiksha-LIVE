/**
 * @module src/app/api/leaderboard/route.ts
 * @description Cached, zero-extra-storage Leaderboard endpoint supporting both All-Content
 * platform standings and per-Cohort filtering (?courseId=...).
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getLeaderboardSnapshot } from "@/services/leaderboard.service";
import { handleApiError } from "@/lib/api-error";

export async function GET(req: Request) {
  try {
    const session = await getCurrentSession();
    const url = new URL(req.url);
    const limitParam = parseInt(url.searchParams.get("limit") || "15", 10);
    const limit = Number.isNaN(limitParam) ? 15 : Math.min(Math.max(limitParam, 1), 50);
    const courseIdParam = url.searchParams.get("courseId")?.trim() || null;

    const snapshot = await getLeaderboardSnapshot({
      limit,
      viewerUserId: session?.sub,
      courseId: courseIdParam,
    });

    return NextResponse.json(
      { success: true, data: snapshot },
      {
        headers: {
          "Cache-Control": session
            ? "private, max-age=60"
            : "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    return handleApiError(error, "LEADERBOARD_ERROR", "Unable to load leaderboard");
  }
}
