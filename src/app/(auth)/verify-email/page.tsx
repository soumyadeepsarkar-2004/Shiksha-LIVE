/**
 * @module src/app/(auth)/verify-email/page.tsx
 * @description Confirms single-use email verification tokens safely via POST to avoid
 * prefetch scanner false-consumption of GET URLs.
 */
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";

function VerifyEmailStatus() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const triggeredRef = useRef(false);

  const [status, setStatus] = useState<"verifying" | "verified" | "error">(
    token ? "verifying" : "error"
  );
  const [message, setMessage] = useState<string>(
    token
      ? "Confirming your email verification link..."
      : "Verification token missing from URL. Sign in and click Resend Verification from your profile."
  );

  useEffect(() => {
    if (!token || triggeredRef.current) return;
    triggeredRef.current = true;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error?.message || "Invalid or expired verification link.");
        }
        setStatus("verified");
        setMessage(
          data.data?.email
            ? `${data.data.email} is now verified on SikshaLive.`
            : "Your email address has been verified."
        );
      })
      .catch((err: any) => {
        setStatus("error");
        setMessage(err.message || "Unable to verify this email link.");
      });
  }, [token]);

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] py-8 px-6 rounded-3xl sm:px-10 space-y-5 text-center">
      {status === "verifying" && (
        <div className="py-6 flex flex-col items-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#084036]" />
          <p className="text-xs font-medium text-[#4B5B56]">{message}</p>
        </div>
      )}

      {status === "verified" && (
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#8EF3B8]/40 flex items-center justify-center text-[#084036]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-headline text-lg font-medium text-[#084036]">Email Verified</h2>
            <p className="text-xs text-[#4B5B56] leading-relaxed">{message}</p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full text-xs font-semibold text-white bg-[#084036] hover:bg-[#052E27] transition"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center justify-center py-2.5 px-5 rounded-full text-xs font-semibold text-[#084036] bg-[#F3F2E7] hover:bg-[#E6E8E0] transition"
            >
              <span>View Profile</span>
            </Link>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-headline text-lg font-medium text-[#084036]">
              Verification Link Invalid
            </h2>
            <p className="text-xs text-[#4B5B56] leading-relaxed">{message}</p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              href="/profile"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full text-xs font-semibold text-white bg-[#084036] hover:bg-[#052E27] transition"
            >
              <span>Open Profile Settings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center py-2.5 px-5 rounded-full text-xs font-semibold text-[#084036] bg-[#F3F2E7] hover:bg-[#E6E8E0] transition"
            >
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/30 blur-[110px]"
        aria-hidden="true"
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 relative z-10">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="light" size="lg" subtitle="Student Identity Verification" />
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Suspense fallback={<div className="text-center text-xs text-[#6D7D77] py-10">Verifying email...</div>}>
          <VerifyEmailStatus />
        </Suspense>
      </div>
    </div>
  );
}
