/**
 * @module src/components/analytics/PostHogProvider.tsx
 * @description Client-side PostHog analytics, session replay, and automatic exception capture.
 */
"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { PostHogProvider as PHProvider } from "posthog-js/react";

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || "";
const POSTHOG_UI_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_UI_HOST?.trim() || "https://us.posthog.com";

let posthogInitialized = false;

function ensurePostHogInitialized() {
  if (!POSTHOG_KEY || posthogInitialized || typeof window === "undefined") return;
  posthog.init(POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: POSTHOG_UI_HOST,
    capture_pageview: false,
    capture_pageleave: true,
    capture_exceptions: true,
    capture_dead_clicks: true,
    capture_heatmaps: true,
    person_profiles: "identified_only",
    autocapture: true,
  });
  posthogInitialized = true;
}

export function captureClientException(error: unknown) {
  if (!POSTHOG_KEY) return;
  ensurePostHogInitialized();
  try {
    posthog.captureException(error);
  } catch {
    // Never throw from telemetry helpers
  }
}

export function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!POSTHOG_KEY || !pathname) return;
    ensurePostHogInitialized();
    const qs = searchParams?.toString();
    const url = qs ? `${window.location.origin}${pathname}?${qs}` : `${window.location.origin}${pathname}`;
    posthog.capture("$pageview", { $current_url: url });
  }, [pathname, searchParams]);

  return null;
}

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensurePostHogInitialized();
  }, []);

  if (!POSTHOG_KEY) {
    return <>{children}</>;
  }

  return <PHProvider client={posthog}>{children}</PHProvider>;
}
