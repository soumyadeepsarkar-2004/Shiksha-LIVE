/**
 * @module src/app/api/health/route.ts
 * @description Health check, database latency probe, and non-sensitive backing service readiness.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { isRedisConfigured } from "@/lib/redis";
import { isS3Configured, isServerlessRuntime, isVercelBlobConfigured } from "@/lib/s3";
import { isStreamSigningConfigured } from "@/lib/stream";
import { getPaymentGatewayMode } from "@/lib/payments";
import { isEmailConfigured } from "@/lib/email";
import { isPostHogConfigured } from "@/lib/posthog-server";
import { isAltchaConfigured } from "@/lib/altcha";
import { logStructuredEvent } from "@/lib/logger";

export const dynamic = "force-dynamic";

const PUBLIC_BUILD_ID = (
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  "local-dev"
).slice(0, 12);

export async function GET() {
  const start = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);
    const session = await getCurrentSession();

    // Return only non-sensitive uptime metadata publicly; restrict topology details to ADMIN
    if (session?.role === "ADMIN") {
      const redisActive = isRedisConfigured();
      const storageMode = isS3Configured()
        ? "s3"
        : isVercelBlobConfigured()
          ? "vercel-blob"
          : isServerlessRuntime()
            ? "unconfigured-serverless"
            : "local";

      const sentryActive = Boolean(process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN);
      const posthogActive = isPostHogConfigured();
      const monitoringMode =
        posthogActive && sentryActive
          ? "posthog+sentry"
          : posthogActive
            ? "posthog"
            : sentryActive
              ? "sentry"
              : "console";

      return NextResponse.json({
        status: "healthy",
        database: "connected",
        latencyMs,
        buildId: PUBLIC_BUILD_ID,
        services: {
          storage: storageMode,
          rateLimit: redisActive ? "redis" : "memory",
          authCache: redisActive ? "redis+memory" : "memory",
          videoSigning: isStreamSigningConfigured() ? "rs256" : "unsigned",
          monitoring: monitoringMode,
          botProtection: isAltchaConfigured() ? "altcha-pow+redis" : "rate-limit-only",
          payments: getPaymentGatewayMode(),
          email: isEmailConfigured() ? "smtp-configured" : "in-app-only",
          supportEmail: isEmailConfigured("support") ? "smtp-configured" : "in-app-only",
          oauth:
            process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
              ? "google-pkce"
              : "disabled",
          aiTutor: process.env.GEMINI_API_KEY?.trim() ? "gemini-free" : "fallback",
        },
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      latencyMs,
      buildId: PUBLIC_BUILD_ID,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    logStructuredEvent("error", "HEALTH_CHECK_DB_FAILED", {
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(
      {
        status: "unhealthy",
        latencyMs: Math.round(performance.now() - start),
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
