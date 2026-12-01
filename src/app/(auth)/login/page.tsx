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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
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
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel py-8 px-6 rounded-3xl sm:px-10 space-y-6">
      {error && (
        <div className="p-3.5 bg-red-500/15 backdrop-blur-md border border-red-400/30 rounded-2xl flex items-center space-x-2.5 text-xs text-red-200">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-200">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-200">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-2xl text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-2xl shadow-lg shadow-blue-500/25 text-xs font-headline font-bold text-white bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-400/50 disabled:opacity-50 transition"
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

      <div className="pt-3 text-center text-[11px] text-slate-400 border-t border-white/10">
        <span>Protected by enterprise HS256 cryptographic session tokens</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="flex justify-center pb-2">
          <SikshaLogo variant="dark" size="lg" subtitle="Unified Student & Faculty Portal" />
        </div>
        <h2 className="font-headline font-extrabold text-xl text-white tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="text-xs text-slate-400">
          Or{" "}
          <Link href="/register" className="font-semibold text-blue-400 hover:text-blue-300">
            register for a new student cohort account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Suspense fallback={<div className="text-center text-xs text-slate-400 py-10">Loading sign in...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
