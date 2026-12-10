/**
 * @module src/lib/audit.ts
 * @description Non-blocking persistent audit logger recording administrative mutations,
 * credential rotations, doubt resolutions, and payment confirmations.
 */
import prisma from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limiter";
import { logStructuredEvent } from "@/lib/logger";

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
    logStructuredEvent("warn", "AUDIT_LOG_FAILED", {
      action: entry.action,
      targetType: entry.targetType,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
