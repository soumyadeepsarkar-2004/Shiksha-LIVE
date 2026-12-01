/**
 * @module sentry.server.config.ts
 * @description Server-side Sentry initialization (active when SENTRY_DSN is configured).
 */
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.2,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
  });
}
