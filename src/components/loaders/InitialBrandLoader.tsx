/**
 * @module src/components/loaders/InitialBrandLoader.tsx
 * @description Unique SikshaLive initial session splash loader using the Mortarboard &
 * Broadcast Spark crest inside counter-rotating Deep Forest & Fresh Mint orbital rings.
 * Automatically clears after initial hydration and never blocks subsequent navigations.
 */
"use client";

import { useEffect, useState } from "react";
import { SikshaBrandMark } from "@/components/brand/SikshaLogo";

const SESSION_KEY = "siksha_initial_splash_seen_v1";

export default function InitialBrandLoader() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) {
        return;
      }
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const fadeTimer = window.setTimeout(() => setFading(true), 460);
    const removeTimer = window.setTimeout(() => setVisible(false), 780);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Loading SikshaLive platform"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAFBF8]/95 backdrop-blur-md transition-opacity duration-300 pointer-events-none select-none no-print ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Orbital Crest Emblem */}
      <div className="relative flex items-center justify-center w-24 h-24">
        <span className="absolute inset-0 rounded-full border-2 border-dashed border-[#084036]/25 animate-[spin_9s_linear_infinite]" />
        <span className="absolute inset-1.5 rounded-full border-2 border-t-[#8EF3B8] border-r-[#084036] border-b-transparent border-l-transparent animate-[spin_1.1s_linear_infinite]" />
        <div className="w-14 h-14 rounded-2xl bg-[#084036] shadow-[0_14px_30px_-8px_rgba(8,64,54,0.45)] flex items-center justify-center animate-pulse">
          <SikshaBrandMark variant="light" className="w-8 h-8" />
        </div>
      </div>

      {/* Editorial Wordmark + Mint Progress Track */}
      <div className="mt-5 flex flex-col items-center gap-2.5">
        <span className="font-headline font-semibold text-lg tracking-tight text-[#084036]">
          Siksha<span className="text-[#147A65]">Live</span>
        </span>
        <div className="w-40 h-1.5 rounded-full bg-[#E6E8E0] overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#084036] via-[#8EF3B8] to-[#084036] animate-route-slide" />
        </div>
        <span className="text-[11px] font-medium uppercase tracking-widest text-[#4B5B56]">
          Academic Cohort Studio
        </span>
      </div>
    </div>
  );
}
