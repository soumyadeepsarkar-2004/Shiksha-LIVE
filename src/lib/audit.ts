/**
 * @module src/lib/audit.ts
 * @description Non-blocking persistent audit logger recording administrative mutations,
 * credential rotations, doubt resolutions, and payment confirmations.
 */
import prisma from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limiter";

export interface AuditEntryInput {
  actorId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  req?: Request;
}

export async function recordAuditLog(entry: AuditEntryInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId,
        actorEmail: entry.actorEmail,
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId,
        metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
        ipAddress: entry.req ? getClientIp(entry.req) : null,
      },
    });
  } catch (err) {
    console.warn("AuditLog persistence failed:", err);
  }
}
