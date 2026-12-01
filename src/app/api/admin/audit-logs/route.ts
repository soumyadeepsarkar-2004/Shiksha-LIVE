/**
 * @module src/app/api/admin/audit-logs/route.ts
 * @description Read-only administrative security and mutation audit ledger endpoint.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ success: true, data: { logs } });
  } catch (error) {
    return handleApiError(error, "AUDIT_LOG_ERROR", "Unable to load audit ledger");
  }
}
