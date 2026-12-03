/**
 * @module src/app/api/admin/stats/route.ts
 * @description Operational telemetry for Admin Studio overview.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/services/admin.service";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminStats();

    return NextResponse.json({ success: true, data: stats });
  } catch (error) {
    return handleApiError(error, "ADMIN_AUTH_ERROR", "Unable to retrieve admin telemetry");
  }
}
