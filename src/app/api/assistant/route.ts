/**
 * @module src/app/api/assistant/route.ts
 * @description Role- and route-aware SikshaLive Platform AI Assistant connecting Guests,
 * Registered Scholars, and Admins to live platform context with strict quota/privacy boundaries.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { checkRateLimitAsync } from "@/lib/rate-limiter";
import {
  COPILOT_MAX_QUESTION_CHARS,
  generatePlatformAssistantReply,
  type PlatformOperationalSnapshot,
} from "@/lib/gemini-copilot";
import { handleApiError } from "@/lib/api-error";

const AssistantRequestSchema = z.object({
  question: z.string().trim().min(2, "Ask a question").max(COPILOT_MAX_QUESTION_CHARS),
  pathname: z.string().max(120).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getCurrentSession();
    const role: "GUEST" | "STUDENT" | "ADMIN" =
      session?.role === "ADMIN" ? "ADMIN" : session ? "STUDENT" : "GUEST";

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateKey = session ? `platform-ai:user:${session.sub}` : `platform-ai:guest:${ip}`;
    const limitPerMin = session ? 8 : 4;

    const burst = await checkRateLimitAsync(rateKey, limitPerMin, 60_000);
    if (!burst.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Please wait ${burst.retryAfterSeconds}s before asking again.`,
          },
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = AssistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const [publishedCourses, activeCouponsCount] = await Promise.all([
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
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.coupon.count({ where: { isActive: true } }),
    ]);

    const snapshot: PlatformOperationalSnapshot = {
      publishedCourses,
      activeCouponsCount,
    };

    if (role === "ADMIN") {
      const [openDoubtsCount, openContactQueriesCount, totalStudents] = await Promise.all([
        prisma.courseDoubt.count({ where: { facultyAnswer: null } }),
        prisma.contactFeedback.count({ where: { status: "OPEN" } }),
        prisma.user.count({ where: { role: "STUDENT" } }),
      ]);
      snapshot.adminStats = { openDoubtsCount, openContactQueriesCount, totalStudents };
    } else if (role === "STUDENT" && session) {
      const [enrollments, certificatesCount] = await Promise.all([
        prisma.enrollment.findMany({
          where: { userId: session.sub },
          select: {
            courseId: true,
            progressPct: true,
            course: { select: { title: true } },
          },
          take: 8,
        }),
        prisma.certificate.count({ where: { userId: session.sub } }),
      ]);
      snapshot.studentStats = {
        fullName: session.fullName,
        enrollments: enrollments.map((e) => ({
          courseId: e.courseId,
          title: e.course.title,
          progressPct: e.progressPct,
        })),
        certificatesCount,
      };
    }

    const result = await generatePlatformAssistantReply({
      role,
      pathname: parsed.data.pathname || "/",
      question: parsed.data.question,
      platformSnapshot: snapshot,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        role,
      },
    });
  } catch (error) {
    return handleApiError(error, "ASSISTANT_ERROR", "Platform assistant unavailable right now");
  }
}
