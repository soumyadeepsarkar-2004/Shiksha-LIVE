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
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] rounded-3xl p-8 text-center space-y-6">
        <div className="flex justify-center">
          <SikshaLogo variant="light" size="lg" />
        </div>

        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#8EF3B8]/40 border border-[#084036]/10 flex items-center justify-center text-[#084036]">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-headline font-medium text-[#084036] tracking-tight">
            You have been signed out
          </h1>
          <p className="text-xs text-[#4B5B56] leading-relaxed">
            Your active session on SikshaLive has safely ended and your authentication cookie has been cleared.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Link
            href="/login"
            className="w-full sm:w-auto btn-forest px-6 py-2.5 text-xs space-x-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In Again</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto btn-outline-forest px-6 py-2.5 text-xs space-x-2"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-[#E6E8E0]">
          <p className="text-[11px] text-[#6D7D77]">
            SikshaLive Institutional Learning Infrastructure
          </p>
        </div>
      </div>
    </div>
  );
}
