/**
 * @module src/app/global-error.tsx
 * @description Root error boundary capturing unhandled client/SSR exceptions in Sentry.
 */
"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#040816] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white/[0.04] border border-white/15 rounded-3xl p-8 text-center space-y-4 backdrop-blur-xl">
          <h1 className="text-xl font-black text-white">Something went wrong</h1>
          <p className="text-xs text-slate-300">
            An unexpected application error occurred and has been logged for investigation.
          </p>
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 text-xs font-bold text-white"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
