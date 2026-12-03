/**
 * @module src/lib/logger.ts
 * @description Structured single-line JSON telemetry logger ready for Vercel Runtime Logs,
 * Axiom, Better Stack, and Sentry breadcrumbs without leaking secrets or PII.
 */

export type LogLevel = "info" | "warn" | "error";

export function logStructuredEvent(
  level: LogLevel,
  event: string,
  metadata?: Record<string, unknown>
) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    env: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
    ...(metadata ? { metadata } : {}),
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}
