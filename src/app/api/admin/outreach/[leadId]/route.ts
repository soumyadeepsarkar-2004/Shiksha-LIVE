/**
 * @module src/app/api/admin/outreach/[leadId]/route.ts
 * @description Admin PATCH endpoint to update Campus Ambassador / RSVP lead review status.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";

const statusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "APPROVED"]),
});

export async function PATCH(
  req: Request,
  { params }: { params: { leadId: string } }
) {
  try {
    const admin = await requireAdmin();
    const raw = await req.json();
    const parsed = statusSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid lead status" },
        },
        { status: 400 }
      );
    }

    const updated = await prisma.outreachLead.update({
      where: { id: params.leadId },
      data: { status: parsed.data.status },
    });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "UPDATE_OUTREACH_LEAD",
      targetType: "OutreachLead",
      targetId: updated.id,
      metadata: { status: updated.status },
      req,
    });

    return NextResponse.json({ success: true, data: { lead: updated } });
  } catch (error) {
    return handleApiError(error, "ADMIN_LEAD_UPDATE_ERROR", "Unable to update lead status");
  }
}
