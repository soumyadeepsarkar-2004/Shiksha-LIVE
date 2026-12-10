/**
 * @module src/app/(auth)/login/page.tsx
 * @description Unified Sign-In portal with automatic role-based redirect.
 */
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, ShieldAlert, Loader2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import PasswordInput from "@/components/auth/PasswordInput";
import AltchaWidget from "@/components/security/AltchaWidget";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET set in your environment variables. You can still sign in with email and password.",
  access_denied: "Google Sign-In was canceled.",
  invalid_oauth_state: "Your Google Sign-In session expired. Please try again.",
  token_exchange_failed:
    "Google authorization could not be completed. Confirm the Authorized Redirect URI in Google Cloud Console ends with /api/auth/google/callback.",
  profile_fetch_failed: "Unable to read your Google profile information. Please try again.",
  unverified_email: "Your Google account must have a verified email address.",
  rate_limited: "Too many sign-in attempts. Please wait a minute before retrying.",
  oauth_failed: "Google Sign-In encountered a temporary error. Please try again.",
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "";
  const redirectTarget =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "";
  const rawRef = searchParams.get("ref") || "";
  const referralCode = rawRef.replace(/[^A-Za-z0-9_-]/g, "").toUpperCase().slice(0, 32);
  const isSessionExpired = searchParams.get("reason") === "session_expired";
  const oauthErrorKey = searchParams.get("oauth_error") || "";
  const oauthErrorMessage = oauthErrorKey
    ? OAUTH_ERROR_MESSAGES[oauthErrorKey] || "Google Sign-In could not be completed. Please try again."
    : null;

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
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, captchaToken }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Invalid credentials");
      }

      const destination = redirectTarget || data.data.redirectUrl || "/dashboard";
      router.push(destination);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setCaptchaResetKey((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] py-8 px-6 rounded-3xl sm:px-10 space-y-5">
      {(error || oauthErrorMessage) && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2.5 text-xs text-red-700">
          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error || oauthErrorMessage}</span>
        </div>
      )}
      {!error && !oauthErrorMessage && isSessionExpired && (
        <div className="p-3.5 bg-[#FFF8E6] border border-[#F4DF9F] rounded-2xl flex items-center space-x-2.5 text-xs text-[#7A5400]">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Your session expired. Sign in again to continue where you left off.</span>
        </div>
      )}

      <GoogleSignInButton
        redirectTo={redirectTarget}
        referralCode={referralCode || undefined}
        label="Continue with Google"
      />

      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#E6E8E0]" />
        <span className="shrink mx-3 text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
          Or sign in with email
        </span>
        <div className="flex-grow border-t border-[#E6E8E0]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-[#084036]">Password</label>
            <Link
              href={
                redirectTarget
                  ? `/forgot-password?redirect=${encodeURIComponent(redirectTarget)}`
                  : "/forgot-password"
              }
              className="py-1.5 inline-block text-[11px] font-semibold text-[#147A65] hover:text-[#084036] transition"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <AltchaWidget onTokenChange={setCaptchaToken} resetKey={captchaResetKey} />

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-full text-xs font-headline font-semibold text-white bg-[#084036] hover:bg-[#052E27] focus:outline-none focus:ring-2 focus:ring-[#8EF3B8] disabled:opacity-50 transition shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4 mr-2" />
              <span>Sign In</span>
            </>
          )}
        </button>
      </form>

      <div className="pt-3 text-center text-[11px] text-[#6D7D77] border-t border-[#E6E8E0]">
        <span>Protected by enterprise HS256 cryptographic session tokens</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#8EF3B8]/30 blur-[110px]"
        aria-hidden="true"
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 relative z-10">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="light" size="lg" subtitle="Unified Student & Faculty Portal" />
        </div>
        <h2 className="font-headline font-medium text-2xl text-[#084036] tracking-tight">
          Sign in to your account
        </h2>
        <Suspense fallback={null}>
          <RegisterPromptLink />
        </Suspense>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Suspense fallback={<div className="text-center text-xs text-[#6D7D77] py-10">Loading sign in...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}

function RegisterPromptLink() {
  const sp = useSearchParams();
  const r = sp.get("redirect") || "";
  const safeR = r.startsWith("/") && !r.startsWith("//") ? r : "";
  const rawRef = sp.get("ref") || "";
  const safeRef = rawRef.replace(/[^A-Za-z0-9_-]/g, "").toUpperCase().slice(0, 32);
  const qs = new URLSearchParams();
  if (safeR) qs.set("redirect", safeR);
  if (safeRef) qs.set("ref", safeRef);
  const registerHref = qs.toString() ? `/register?${qs.toString()}` : "/register";
  return (
    <p className="text-xs text-[#4B5B56]">
      Or{" "}
      <Link
        href={registerHref}
        className="inline-block py-1 font-semibold text-[#084036] underline decoration-[#8EF3B8] decoration-2 underline-offset-4 hover:text-[#147A65]"
      >
        register for a new student cohort account
      </Link>
    </p>
  );
}
