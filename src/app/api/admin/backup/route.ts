/**
 * @module src/app/api/admin/backup/route.ts
 * @description Admin-only sanitized JSON snapshot exporter for rapid point-in-time recovery.
 * Excludes sensitive credentials (passwordHash, tokenVersion, OAuth secrets).
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync } from "@/lib/rate-limiter";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await requireAdmin();
    const rl = await checkRateLimitAsync(`admin:backup:${session.sub}`, 5, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMIT_EXCEEDED", message: "Please wait a minute before exporting another backup snapshot." } },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const [users, courses, enrollments, certificates, doubts, doubtMessages, contactFeedback] =
      await Promise.all([
        prisma.user.findMany({
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            headline: true,
            isPublicProfile: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.course.findMany({
          include: {
            modules: {
              orderBy: { orderIndex: "asc" },
              include: {
                lessons: { orderBy: { orderIndex: "asc" } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.enrollment.findMany({ orderBy: { enrolledAt: "desc" } }),
        prisma.certificate.findMany({ orderBy: { issuedAt: "desc" } }),
        prisma.courseDoubt.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.courseDoubtMessage.findMany({ orderBy: { createdAt: "asc" } }),
        prisma.contactFeedback.findMany({ orderBy: { createdAt: "desc" } }),
      ]);

    const exportedAt = new Date().toISOString();
    const snapshot = {
      schemaVersion: "sikshalive-backup-v1",
      exportedAt,
      counts: {
        users: users.length,
        courses: courses.length,
        enrollments: enrollments.length,
        certificates: certificates.length,
        doubts: doubts.length,
        doubtMessages: doubtMessages.length,
        contactFeedback: contactFeedback.length,
      },
      data: {
        users,
        courses,
        enrollments,
        certificates,
        doubts,
        doubtMessages,
        contactFeedback,
      },
    };

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "ADMIN_BACKUP_EXPORT",
      targetType: "SYSTEM",
      targetId: exportedAt,
      metadata: snapshot.counts,
      req,
    });

    const dateLabel = exportedAt.slice(0, 10);
    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="sikshalive-snapshot-${dateLabel}.json"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error, "BACKUP_EXPORT_ERROR", "Unable to generate database snapshot");
  }
}
