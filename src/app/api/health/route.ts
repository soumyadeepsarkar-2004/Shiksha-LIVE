/**
 * @module src/app/api/health/route.ts
 * @description Health check and database latency probe.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = performance.now();
  try {
    // Perform simple query to measure DB latency
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      latencyMs,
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
