/**
 * @module src/instrumentation-client.ts
 * @description Browser-side Sentry initialization (active when NEXT_PUBLIC_SENTRY_DSN is configured).
 */
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.2,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
