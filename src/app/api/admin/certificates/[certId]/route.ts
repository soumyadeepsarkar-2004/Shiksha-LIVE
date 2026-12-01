/**
 * @module src/app/api/admin/certificates/[certId]/route.ts
 * @description Admin certificate revocation endpoint with AuditLog entry and student notice.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";

export async function DELETE(
  req: Request,
  { params }: { params: { certId: string } }
) {
  try {
    const session = await requireAdmin();

    const cert = await prisma.certificate.findUnique({
      where: { id: params.certId },
      include: { course: { select: { title: true } } },
    });

    if (!cert) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Certificate not found" } },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.certificate.delete({ where: { id: cert.id } });
      await tx.notification.create({
        data: {
          userId: cert.userId,
          title: `Credential Notice: ${cert.course.title}`,
          message: `Certificate ${cert.certificateCode} was revoked by Academic Operations.`,
          type: "system",
          linkUrl: "/profile",
        },
      });
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "CERTIFICATE_REVOKE",
      targetType: "CERTIFICATE",
      targetId: cert.certificateCode,
      metadata: { studentId: cert.userId, courseId: cert.courseId },
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "CERT_REVOKE_ERROR", "Unable to revoke certificate");
  }
}
