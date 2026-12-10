/**
 * @module src/app/(auth)/register/page.tsx
 * @description Student onboarding registration portal matching Stitch Tokens.
 */
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { UserPlus, ShieldAlert, Loader2, Gift } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import PasswordInput from "@/components/auth/PasswordInput";
import AltchaWidget from "@/components/security/AltchaWidget";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "";
  const redirectTarget =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "";
  const rawRef = searchParams.get("ref") || "";
  const referralCode = rawRef.replace(/[^A-Za-z0-9_-]/g, "").toUpperCase().slice(0, 32);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      setError("Please wait a moment for the automatic security check to finish.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          captchaToken,
          ...(referralCode ? { referralCode } : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to create account");
      }

      router.push(redirectTarget || "/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setCaptchaResetKey((k) => k + 1);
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

      {referralCode && (
        <div className="p-3 bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl text-xs text-[#084036] flex items-center gap-2.5">
          <Gift className="w-4 h-4 text-[#147A65] shrink-0" />
          <span>
            Campus invite <strong className="font-mono">{referralCode}</strong> applied — your classmate earns <strong>+50 XP</strong> when you join!
          </span>
        </div>
      )}

      <GoogleSignInButton
        redirectTo={redirectTarget}
        referralCode={referralCode || undefined}
        label="Sign up with Google"
      />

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
            className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">Password</label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </div>

        <AltchaWidget onTokenChange={setCaptchaToken} resetKey={captchaResetKey} />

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
        <Link
          href={(() => {
            const qs = new URLSearchParams();
            if (redirectTarget) qs.set("redirect", redirectTarget);
            if (referralCode) qs.set("ref", referralCode);
            return qs.toString() ? `/login?${qs.toString()}` : "/login";
          })()}
          className="inline-block py-1 font-semibold text-[#084036] underline decoration-[#8EF3B8] decoration-2 underline-offset-4 hover:text-[#147A65]"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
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
        <Suspense fallback={<div className="text-center text-xs text-[#6D7D77] py-10">Loading registration...</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
