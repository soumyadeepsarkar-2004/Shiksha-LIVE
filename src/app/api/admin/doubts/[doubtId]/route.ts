/**
 * @module src/app/api/admin/doubts/[doubtId]/route.ts
 * @description Faculty response & moderation endpoint for resolving or deleting student course queries.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";
import { emailUserById } from "@/services/notification.service";
import { logStructuredEvent } from "@/lib/logger";

const resolveDoubtSchema = z.object({
  facultyAnswer: z.string().trim().min(3, "Answer must be at least 3 characters").max(4000),
});

export async function PATCH(
  req: Request,
  { params }: { params: { doubtId: string } }
) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = resolveDoubtSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const existing = await prisma.courseDoubt.findUnique({
      where: { id: params.doubtId },
      include: { course: { select: { title: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Query not found" } },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const doubt = await tx.courseDoubt.update({
        where: { id: existing.id },
        data: {
          facultyAnswer: parsed.data.facultyAnswer,
          facultyName: session.fullName,
          answeredAt: new Date(),
        },
      });

      await tx.courseDoubtMessage.create({
        data: {
          doubtId: existing.id,
          senderId: session.sub,
          senderName: session.fullName,
          senderRole: "ADMIN",
          message: parsed.data.facultyAnswer,
        },
      });

      await tx.notification.create({
        data: {
          userId: existing.userId,
          title: `Instructor Replied in ${existing.course.title}`,
          message: parsed.data.facultyAnswer.slice(0, 140),
          type: "doubt",
          linkUrl: `/learn/${existing.courseId}`,
        },
      });

      return doubt;
    });

    try {
      await emailUserById(existing.userId, {
        title: `Instructor Replied in ${existing.course.title}`,
        message: parsed.data.facultyAnswer,
        linkUrl: `/learn/${existing.courseId}`,
      });
    } catch (emailErr) {
      logStructuredEvent("warn", "DOUBT_REPLY_EMAIL_FAILED", {
        doubtId: existing.id,
        error: emailErr instanceof Error ? emailErr.message : String(emailErr),
      });
    }

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "DOUBT_ANSWER",
      targetType: "DOUBT",
      targetId: updated.id,
      metadata: { courseId: existing.courseId, studentId: existing.userId },
      req,
    });

    return NextResponse.json({ success: true, data: { doubt: updated } });
  } catch (error) {
    return handleApiError(error, "DOUBT_RESOLVE_ERROR", "Unable to submit instructor reply");
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { doubtId: string } }
) {
  try {
    const session = await requireAdmin();
    const existing = await prisma.courseDoubt.findUnique({
      where: { id: params.doubtId },
      select: { id: true, courseId: true, userId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Query not found" } },
        { status: 404 }
      );
    }

    await prisma.courseDoubt.delete({ where: { id: existing.id } });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "DOUBT_DELETE",
      targetType: "DOUBT",
      targetId: existing.id,
      metadata: { courseId: existing.courseId, studentId: existing.userId },
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DOUBT_DELETE_ERROR", "Unable to delete query");
  }
}
