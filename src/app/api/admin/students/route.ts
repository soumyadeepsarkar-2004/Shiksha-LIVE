/**
 * @module src/app/api/admin/students/route.ts
 * @description Administrative audit ledger of enrolled students, progress, and certificates.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStudentsLedger } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const students = await getStudentsLedger();

    return NextResponse.json({ success: true, data: { students } });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { success: false, error: { code: "ADMIN_ERROR", message: error.message } },
      { status }
    );
  }
}
