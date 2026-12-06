/**
 * @module src/app/(auth)/forgot-password/page.tsx
 * @description Password recovery request page sending time-limited reset links via Zoho Mail.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import TurnstileWidget, { isTurnstileWidgetEnabled } from "@/components/security/TurnstileWidget";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTurnstileWidgetEnabled() && !turnstileToken) {
      setError("Please wait a moment or complete the security check below.");
      return;
    }
    setLoading(true);
    setError(null);
    setSentMessage(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, turnstileToken }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Unable to send reset email right now");
      }

      setSentMessage(
        data.data?.message ||
          "If an account exists for that email address, a password reset link has been sent."
      );
    } catch (err: any) {
      setError(err.message);
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/30 blur-[110px]"
        aria-hidden="true"
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 relative z-10">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="light" size="lg" subtitle="Account Security Recovery" />
        </div>
        <h1 className="font-headline font-medium text-2xl text-[#084036] tracking-tight">
          Reset your password
        </h1>
        <p className="text-xs text-[#4B5B56]">
          Enter your registered email address and we will send a 30-minute recovery link.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] py-8 px-6 rounded-3xl sm:px-10 space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2.5 text-xs text-red-700">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {sentMessage ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#8EF3B8]/25 border border-[#8EF3B8] rounded-2xl flex items-start space-x-3 text-xs text-[#084036]">
                <CheckCircle2 className="w-4 h-4 text-[#084036] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Check your inbox</p>
                  <p className="text-[#27443D] leading-relaxed">{sentMessage}</p>
                </div>
              </div>
              <p className="text-[11px] text-[#4B5B56] leading-relaxed">
                Didn&apos;t see it? Check your spam or promotions folder for messages from{" "}
                <span className="font-semibold text-[#084036]">SikshaLive</span>. Links expire in 30 minutes.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#084036]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com or admin@sikshalive.online"
                  className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
                />
              </div>

              <TurnstileWidget onTokenChange={setTurnstileToken} resetKey={turnstileResetKey} />

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-full text-xs font-headline font-semibold text-white bg-[#084036] hover:bg-[#052E27] focus:outline-none focus:ring-2 focus:ring-[#8EF3B8] disabled:opacity-50 transition shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    <span>Send Recovery Link</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-3 text-center border-t border-[#E6E8E0]">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#084036] hover:text-[#147A65] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
