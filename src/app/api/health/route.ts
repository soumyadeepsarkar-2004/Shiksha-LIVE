/**
 * @module src/app/api/health/route.ts
 * @description Health check, database latency probe, and non-sensitive backing service readiness.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isRedisConfigured } from "@/lib/redis";
import { isS3Configured, isServerlessRuntime, isVercelBlobConfigured } from "@/lib/s3";
import { isStreamSigningConfigured } from "@/lib/stream";
import { getPaymentGatewayMode } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);
    const redisActive = isRedisConfigured();

    const storageMode = isS3Configured()
      ? "s3"
      : isVercelBlobConfigured()
        ? "vercel-blob"
        : isServerlessRuntime()
          ? "unconfigured-serverless"
          : "local";

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      latencyMs,
      services: {
        storage: storageMode,
        rateLimit: redisActive ? "redis" : "memory",
        authCache: redisActive ? "redis+memory" : "memory",
        videoSigning: isStreamSigningConfigured() ? "rs256" : "unsigned",
        monitoring:
          process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN
            ? "sentry"
            : "console",
        payments: getPaymentGatewayMode(),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error.message,
        latencyMs: Math.round(performance.now() - start),
      },
      { status: 500 }
    );
  }
}
