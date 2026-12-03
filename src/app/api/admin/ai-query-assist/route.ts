/**
 * @module src/app/api/admin/ai-query-assist/route.ts
 * @description Platform-context-aware Admin Query & Support Assistant. Drafts respectful,
 * accurate admin responses with explicit approval checklists (never auto-sending without consent).
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import { generateAdminQueryAssist } from "@/lib/gemini-copilot";
import { handleApiError } from "@/lib/api-error";

const QueryAssistSchema = z.object({
  doubtId: z.string().optional(),
  question: z.string().trim().min(3).max(600).optional(),
  category: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();

    const rate = await checkRateLimitAsync(`admin-query-assist:${session.sub}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Wait ${rate.retryAfterSeconds}s before requesting another AI draft.`,
          },
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = QueryAssistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const [publishedCourses, activeCouponsCount, doubtRecord] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true },
        select: {
          title: true,
          batchTag: true,
          durationLabel: true,
          deliveryMode: true,
          pricePaise: true,
          slug: true,
        },
        take: 8,
        orderBy: { createdAt: "desc" },
      }),
      prisma.coupon.count({ where: { isActive: true } }),
      parsed.data.doubtId
        ? prisma.courseDoubt.findUnique({
            where: { id: parsed.data.doubtId },
            include: {
              user: { select: { fullName: true } },
              course: { select: { title: true } },
              lessonItem: { select: { title: true } },
              messages: { orderBy: { createdAt: "asc" }, take: 8 },
            },
          })
        : Promise.resolve(null),
    ]);

    const questionText = doubtRecord?.question || parsed.data.question;
    if (!questionText) {
      return NextResponse.json(
        { success: false, error: { code: "BAD_REQUEST", message: "Provide doubtId or question text" } },
        { status: 400 }
      );
    }

    const assist = await generateAdminQueryAssist({
      question: questionText,
      category: doubtRecord?.category || parsed.data.category,
      courseTitle: doubtRecord?.course?.title,
      lessonTitle: doubtRecord?.lessonItem?.title,
      studentName: doubtRecord?.user?.fullName,
      threadMessages: doubtRecord?.messages.map((m) => ({
        senderRole: m.senderRole,
        senderName: m.senderName,
        message: m.message,
      })),
      platformSnapshot: {
        publishedCourses,
        activeCouponsCount,
      },
    });

    return NextResponse.json({ success: true, data: assist });
  } catch (error) {
    return handleApiError(error, "ADMIN_QUERY_ASSIST_ERROR", "Unable to draft reply right now");
  }
}
