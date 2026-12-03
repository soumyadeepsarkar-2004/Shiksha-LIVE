/**
 * @module src/app/api/admin/students/route.ts
 * @description Administrative audit ledger of enrolled students, progress, and certificates.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStudentsLedger } from "@/services/admin.service";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const students = await getStudentsLedger();

    return NextResponse.json({ success: true, data: { students } });
  } catch (error) {
    return handleApiError(error, "ADMIN_ERROR", "Unable to retrieve students ledger");
  }
}
