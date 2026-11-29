"use client";

/**
 * @module src/app/(auth)/logout/page.tsx
 * @description Dedicated sign-out confirmation page ensuring all credentials and session state are invalidated.
 */

import React, { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, LogIn, Home } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";

export default function LogoutPage() {
  useEffect(() => {
    // Fire API call to ensure cookies are cleared on server
    fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }).catch(() => {
      // Ignore network errors on logout confirmation
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E1E6EB] rounded-2xl shadow-xl p-8 text-center space-y-6">
        <div className="flex justify-center">
          <SikshaLogo size="lg" />
        </div>

        <div className="mx-auto w-14 h-14 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0056D2]">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-[#1F1F1F] tracking-tight">
            You Have Been Signed Out
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Your active session on Siksha Live has safely ended. Thank you for using our interactive learning platform.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-lg bg-[#0056D2] hover:bg-[#00419E] text-white text-xs font-bold transition shadow-sm"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In Again</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <p className="text-[11px] text-slate-400">
            Siksha Live Next-Gen Learning Infrastructure
          </p>
        </div>
      </div>
    </div>
  );
}
