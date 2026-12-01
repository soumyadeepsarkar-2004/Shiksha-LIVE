/**
 * @module src/app/api/admin/doubts/route.ts
 * @description Admin/Faculty doubt queue API listing open and answered scholar doubts.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "open";

    const where =
      status === "open"
        ? { facultyAnswer: null }
        : status === "resolved"
          ? { facultyAnswer: { not: null } }
          : {};

    const doubts = await prisma.courseDoubt.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      take: 100,
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        course: { select: { id: true, title: true, batchTag: true } },
        lessonItem: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json({ success: true, data: { doubts } });
  } catch (error) {
    return handleApiError(error, "ADMIN_DOUBTS_ERROR", "Unable to load doubt resolution queue");
  }
}
