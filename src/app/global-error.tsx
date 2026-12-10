/**
 * @module src/app/global-error.tsx
 * @description Root error boundary capturing unhandled client/SSR exceptions in Sentry.
 */
"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { captureClientException } from "@/components/analytics/PostHogProvider";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    }
    captureClientException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F3F2E7] text-[#084036] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-[#E6E8E0] rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <h1 className="text-xl font-semibold text-[#084036]">Something went wrong</h1>
          <p className="text-xs text-[#4B5B56]">
            An unexpected application error occurred and has been logged for investigation.
          </p>
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-full bg-[#084036] hover:bg-[#0B5547] text-white font-semibold px-6 py-2.5 text-xs transition shadow-sm"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
