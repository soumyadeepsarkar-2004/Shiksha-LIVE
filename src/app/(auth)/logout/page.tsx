"use client";

/**
 * @module src/app/(auth)/logout/page.tsx
 * @description Dedicated sign-out confirmation page ensuring all credentials and session state are invalidated.
 */

import React, { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, LogIn, Home } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";

export default function LogoutPage() {
  useEffect(() => {
    fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }).catch(() => {
      // Ignore network errors on logout confirmation
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#040816] via-[#071333] to-[#040816] text-white flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 text-center space-y-6">
        <div className="flex justify-center">
          <SikshaLogo variant="dark" size="lg" />
        </div>

        <div className="mx-auto w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            You Have Been Signed Out
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your active session on SikshaLive has safely ended and your authentication cookie has been cleared.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white text-xs font-bold transition shadow-lg shadow-blue-500/20"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In Again</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white text-xs font-bold transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-[11px] text-slate-400">
            SikshaLive Institutional Learning Infrastructure
          </p>
        </div>
      </div>
    </div>
  );
}
