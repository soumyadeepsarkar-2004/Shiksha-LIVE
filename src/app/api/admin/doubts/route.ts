/**
 * @module src/app/api/admin/doubts/route.ts
 * @description Full-scale Instructor Query Desk API with multi-filter search, sorting, and live metrics.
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
    const courseId = searchParams.get("courseId") || "";
    const category = searchParams.get("category") || "";
    const q = (searchParams.get("q") || "").trim();
    const sort = searchParams.get("sort") === "upvotes" ? "upvotes" : "newest";

    const where: Record<string, any> = {};
    if (status === "open") where.facultyAnswer = null;
    else if (status === "resolved") where.facultyAnswer = { not: null };
    if (courseId) where.courseId = courseId;
    if (category) where.category = category;
    if (q) {
      where.OR = [
        { question: { contains: q } },
        { user: { fullName: { contains: q } } },
        { user: { email: { contains: q } } },
        { lessonItem: { title: { contains: q } } },
      ];
    }

    const [doubts, openCount, resolvedCount, courses] = await Promise.all([
      prisma.courseDoubt.findMany({
        where,
        orderBy: sort === "upvotes" ? [{ upvotes: "desc" }, { createdAt: "desc" }] : [{ createdAt: "desc" }],
        take: 150,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          course: { select: { id: true, title: true, batchTag: true } },
          lessonItem: { select: { id: true, title: true } },
          messages: { orderBy: { createdAt: "asc" } },
        },
      }),
      prisma.courseDoubt.count({ where: { facultyAnswer: null } }),
      prisma.courseDoubt.count({ where: { facultyAnswer: { not: null } } }),
      prisma.course.findMany({
        select: { id: true, title: true, batchTag: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const total = openCount + resolvedCount;
    const resolutionRatePct = total > 0 ? Math.round((resolvedCount / total) * 100) : 100;

    return NextResponse.json({
      success: true,
      data: {
        doubts,
        courses,
        summary: { total, openCount, resolvedCount, resolutionRatePct },
      },
    });
  } catch (error) {
    return handleApiError(error, "ADMIN_DOUBTS_ERROR", "Unable to load instructor query panel");
  }
}
