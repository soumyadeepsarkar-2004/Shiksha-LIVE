/**
 * @module src/app/(auth)/register/page.tsx
 * @description Student onboarding registration portal matching Stitch Tokens.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import PasswordInput from "@/components/auth/PasswordInput";
import TurnstileWidget, { isTurnstileWidgetEnabled } from "@/components/security/TurnstileWidget";

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTurnstileWidgetEnabled() && !turnstileToken) {
      setError("Please wait a moment or complete the security check below.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, turnstileToken }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to create account");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setTurnstileResetKey((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 sm:px-6 lg:px-8 px-4 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/30 blur-[110px]"
        aria-hidden="true"
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 relative z-10">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="light" size="lg" subtitle="Student Onboarding Portal" />
        </div>
        <h2 className="font-headline font-medium text-2xl text-[#084036] tracking-tight">
          Create student account
        </h2>
        <p className="text-xs text-[#4B5B56]">
          Enroll in live batches, access study materials, and earn verified credentials.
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

          <GoogleSignInButton label="Sign up with Google" />

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[#E6E8E0]" />
            <span className="shrink mx-3 text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
              Or register with email
            </span>
            <div className="flex-grow border-t border-[#E6E8E0]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#084036]">
                Full Name <span className="text-[#4B5B56] font-normal">(Printed on Certificates)</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com or name@sikshalive.online"
                className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036]">Password</label>
              <PasswordInput
                id="register-password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>

            <TurnstileWidget onTokenChange={setTurnstileToken} resetKey={turnstileResetKey} />

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-full text-xs font-headline font-semibold text-[#084036] bg-[#8EF3B8] hover:bg-[#74E9A5] focus:outline-none focus:ring-2 focus:ring-[#084036]/30 disabled:opacity-50 transition shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  <span>Register Account</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-[#4B5B56]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#084036] underline decoration-[#8EF3B8] decoration-2 underline-offset-4 hover:text-[#147A65]">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
