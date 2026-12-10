/**
 * @module src/components/analytics/BuildSkewGuard.tsx
 * @description Zero-cost frontend/backend deployment skew protection replacing paid Skew Protection:
 * recovers cleanly from ChunkLoadError on stale open tabs and notifies users if a newer build deploys.
 */
"use client";

import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";

const CLIENT_BUILD_ID = process.env.NEXT_PUBLIC_APP_BUILD_ID || "local-dev";
const RELOAD_GUARD_KEY = "siksha_skew_reload_build";
const CHECK_COOLDOWN_MS = 5 * 60 * 1000;

export default function BuildSkewGuard() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleChunkMismatch = (reasonText: string) => {
      const lower = reasonText.toLowerCase();
      if (
        lower.includes("chunkloaderror") ||
        lower.includes("loading chunk") ||
        lower.includes("failed to fetch dynamically imported module")
      ) {
        try {
          const alreadyReloaded = sessionStorage.getItem(RELOAD_GUARD_KEY);
          if (alreadyReloaded !== CLIENT_BUILD_ID) {
            sessionStorage.setItem(RELOAD_GUARD_KEY, CLIENT_BUILD_ID);
            window.location.reload();
            return;
          }
        } catch {
          // Storage unavailable; fall back to banner
        }
        setUpdateAvailable(true);
      }
    };

    const onError = (ev: ErrorEvent) => {
      handleChunkMismatch(String(ev.message || ev.error?.name || ""));
    };

    const onRejection = (ev: PromiseRejectionEvent) => {
      const msg =
        ev.reason instanceof Error
          ? `${ev.reason.name}: ${ev.reason.message}`
          : String(ev.reason || "");
      handleChunkMismatch(msg);
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    let lastCheckedAt = Date.now();
    const onVisibility = async () => {
      if (document.visibilityState !== "visible") return;
      if (CLIENT_BUILD_ID === "local-dev") return;
      if (Date.now() - lastCheckedAt < CHECK_COOLDOWN_MS) return;
      lastCheckedAt = Date.now();
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { buildId?: string };
        if (json.buildId && json.buildId !== "local-dev" && json.buildId !== CLIENT_BUILD_ID) {
          setUpdateAvailable(true);
        }
      } catch {
        // Ignore offline/network checks
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (!updateAvailable) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-50 no-print max-w-xs bg-[#084036] text-white border border-[#8EF3B8]/40 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-3 duration-200"
    >
      <RefreshCw className="w-4 h-4 text-[#8EF3B8] shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white">New update available</p>
        <p className="text-[11px] text-[#C9E5DC]">Refresh to sync the latest platform release.</p>
      </div>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-3 py-1.5 rounded-full bg-[#8EF3B8] hover:bg-[#74E9A5] text-[#084036] font-semibold shrink-0 transition"
      >
        Refresh
      </button>
      <button
        type="button"
        onClick={() => setUpdateAvailable(false)}
        aria-label="Dismiss update notification"
        className="text-white/60 hover:text-white p-1 rounded-lg transition shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
