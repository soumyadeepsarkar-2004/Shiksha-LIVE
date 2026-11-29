/**
 * @module src/app/api/admin/stats/route.ts
 * @description Operational telemetry for Admin Studio overview.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminStats();

    return NextResponse.json({ success: true, data: stats });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { success: false, error: { code: "ADMIN_AUTH_ERROR", message: error.message } },
      { status }
    );
  }
}
