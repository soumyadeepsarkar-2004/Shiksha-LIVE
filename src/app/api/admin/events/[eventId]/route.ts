/**
 * @module src/app/api/admin/events/[eventId]/route.ts
 * @description Admin PATCH/DELETE endpoint for managing a LiveEvent session.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  isPublished: z.boolean().optional(),
  meetingUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine((v) => !v || v.startsWith("https://"), {
      message: "Meeting URL must start with https://",
    }),
  promoCouponCode: z.string().trim().max(32).optional().nullable(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { eventId: string } }
) {
  try {
    const admin = await requireAdmin();
    const raw = await req.json();
    const parsed = patchSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid update fields",
          },
        },
        { status: 400 }
      );
    }

    const updated = await prisma.liveEvent.update({
      where: { id: params.eventId },
      data: {
        ...(parsed.data.isPublished !== undefined ? { isPublished: parsed.data.isPublished } : {}),
        ...(parsed.data.meetingUrl !== undefined
          ? { meetingUrl: parsed.data.meetingUrl || null }
          : {}),
        ...(parsed.data.promoCouponCode !== undefined
          ? {
              promoCouponCode: parsed.data.promoCouponCode
                ? parsed.data.promoCouponCode.toUpperCase()
                : null,
            }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "UPDATE_LIVE_EVENT",
      targetType: "LiveEvent",
      targetId: updated.id,
      metadata: parsed.data,
      req,
    });

    return NextResponse.json({ success: true, data: { event: updated } });
  } catch (error) {
    return handleApiError(error, "ADMIN_EVENT_UPDATE_ERROR", "Unable to update live event");
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { eventId: string } }
) {
  try {
    const admin = await requireAdmin();
    await prisma.liveEvent.delete({ where: { id: params.eventId } });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "DELETE_LIVE_EVENT",
      targetType: "LiveEvent",
      targetId: params.eventId,
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "ADMIN_EVENT_DELETE_ERROR", "Unable to delete live event");
  }
}
