/**
 * @module src/app/api/admin/reviews/route.ts
 * @description Admin-only endpoint listing all verified scholar reviews across courses for moderation.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import { getAdminAllReviews } from "@/services/review.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const reviews = await getAdminAllReviews();
    return NextResponse.json({ success: true, data: { reviews } });
  } catch (error) {
    return handleApiError(error, "ADMIN_REVIEWS_ERROR", "Unable to load scholar reviews");
  }
}
