"use client";

import { useEffect } from "react";
import Link from "next/link";
import { captureClientException } from "@/components/analytics/PostHogProvider";

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureClientException(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] bg-[#FAFBF8] text-[#084036] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#E6E8E0] rounded-3xl p-8 text-center space-y-4 shadow-sm">
        <span className="inline-block px-3 py-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
          Recovered Safely
        </span>
        <h2 className="text-xl font-headline font-semibold text-[#084036]">
          Something went wrong loading this view
        </h2>
        <p className="text-xs text-[#4B5B56] leading-relaxed">
          The error has been logged for investigation. You can retry loading this section or return to your dashboard.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-forest px-5 py-2.5 text-xs"
          >
            Try Again
          </button>
          <Link href="/" className="btn-outline-forest px-5 py-2.5 text-xs bg-white">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
