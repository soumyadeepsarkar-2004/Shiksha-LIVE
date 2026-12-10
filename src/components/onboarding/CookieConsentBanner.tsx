"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

const COOKIE_CONSENT_KEY = "siksha_cookie_consent_v1";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const handleDecision = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(
        COOKIE_CONSENT_KEY,
        JSON.stringify({ choice, decidedAt: new Date().toISOString() })
      );
      window.dispatchEvent(new Event("siksha_cookie_decided"));
    } catch {
      // Ignore storage failures
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie and Policy Notice"
      className="fixed bottom-4 left-4 right-[76px] sm:right-auto sm:left-6 sm:max-w-md z-40 no-print bg-[#084036] text-white rounded-3xl border border-[#1A6354] shadow-[0_24px_60px_-15px_rgba(8,64,54,0.45)] p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8EF3B8] uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Privacy &amp; Session Cookies</span>
        </div>
        <button
          type="button"
          onClick={() => handleDecision("essential")}
          aria-label="Dismiss cookie notice"
          className="text-white/60 hover:text-white p-1 rounded-lg transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-[#E7F4EF] leading-relaxed mt-2">
        SikshaLive uses strictly necessary HTTP-only session cookies to keep your sign-in, study progress, and Google OAuth secure. Review our{" "}
        <Link href="/privacy" className="underline text-[#8EF3B8] hover:text-white">
          Privacy Policy
        </Link>
        ,{" "}
        <Link href="/terms" className="underline text-[#8EF3B8] hover:text-white">
          Terms
        </Link>
        , and{" "}
        <Link href="/refund-policy" className="underline text-[#8EF3B8] hover:text-white">
          Refund Policy
        </Link>
        .
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleDecision("accepted")}
          className="px-4 py-2 rounded-full bg-[#8EF3B8] text-[#084036] hover:bg-[#a3f6c6] text-xs font-semibold transition"
        >
          Accept &amp; Continue
        </button>
        <button
          type="button"
          onClick={() => handleDecision("essential")}
          className="px-3.5 py-2 rounded-full border border-white/25 text-white/90 hover:bg-white/10 text-xs font-medium transition"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
