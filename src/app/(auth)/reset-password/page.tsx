/**
 * @module src/app/(auth)/reset-password/page.tsx
 * @description Password reset completion form accepting a single-use token from Zoho Mail.
 */
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LockKeyhole, CheckCircle2, ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token is missing from this link. Please request a new password reset email.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Unable to reset password");
      }

      setCompleted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] py-8 px-6 rounded-3xl sm:px-10 space-y-5">
      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2.5 text-xs text-red-700">
          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!token && !completed ? (
        <div className="space-y-4 text-center">
          <p className="text-xs text-[#4B5B56]">
            This recovery URL does not contain a valid token. Request a fresh link to continue.
          </p>
          <Link
            href="/forgot-password"
            className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full text-xs font-semibold text-white bg-[#084036] hover:bg-[#052E27] transition"
          >
            <span>Request New Reset Link</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : completed ? (
        <div className="space-y-4">
          <div className="p-4 bg-[#8EF3B8]/25 border border-[#8EF3B8] rounded-2xl flex items-start space-x-3 text-xs text-[#084036]">
            <CheckCircle2 className="w-4 h-4 text-[#084036] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Password updated</p>
              <p className="text-[#27443D]">
                Your password has been changed and all prior sessions were revoked for safety.
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className="w-full flex justify-center items-center py-3 px-4 rounded-full text-xs font-headline font-semibold text-[#084036] bg-[#8EF3B8] hover:bg-[#74E9A5] transition shadow-sm gap-2"
          >
            <span>Sign In with New Password</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-full text-xs font-headline font-semibold text-white bg-[#084036] hover:bg-[#052E27] focus:outline-none focus:ring-2 focus:ring-[#8EF3B8] disabled:opacity-50 transition shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <LockKeyhole className="w-4 h-4 mr-2" />
                <span>Save New Password</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/30 blur-[110px]"
        aria-hidden="true"
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 relative z-10">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="light" size="lg" subtitle="Choose a New Password" />
        </div>
        <h1 className="font-headline font-medium text-2xl text-[#084036] tracking-tight">
          Set a new password
        </h1>
        <p className="text-xs text-[#4B5B56]">
          Choose at least 8 characters for your SikshaLive account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Suspense fallback={<div className="text-center text-xs text-[#6D7D77] py-10">Loading recovery form...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
