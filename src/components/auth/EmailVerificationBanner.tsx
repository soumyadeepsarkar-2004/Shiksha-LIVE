/**
 * @module src/components/auth/EmailVerificationBanner.tsx
 * @description Interactive banner allowing signed-in users with unverified emails to
 * dispatch a fresh 24-hour verification link via Zoho Mail.
 */
"use client";

import { useState } from "react";
import { MailCheck, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function EmailVerificationBanner({ email }: { email: string }) {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Unable to send verification email right now");
      }
      setFeedback(data.data?.message || `Verification link sent to ${email}.`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <MailCheck className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xs font-semibold text-[#084036]">Verify your email address</h3>
          <p className="text-[11px] text-[#4B5B56] leading-relaxed">
            Confirm <span className="font-semibold text-[#084036]">{email}</span> so password recovery,
            cohort reminders, and certificate notifications arrive reliably.
          </p>
          {feedback && (
            <p className="text-[11px] font-medium text-[#084036] flex items-center gap-1 pt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#147A65] shrink-0" />
              <span>{feedback}</span>
            </p>
          )}
          {error && (
            <p className="text-[11px] font-medium text-red-700 flex items-center gap-1 pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleResend}
        disabled={sending}
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#084036] hover:bg-[#052E27] text-white text-xs font-semibold transition shrink-0 disabled:opacity-50"
      >
        {sending ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            <span>Resend Verification</span>
          </>
        )}
      </button>
    </div>
  );
}
