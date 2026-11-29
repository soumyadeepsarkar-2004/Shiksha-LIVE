/**
 * @module src/app/(auth)/login/page.tsx
 * @description Unified Sign-In portal with automatic role-based redirect and 1-click demo profiles.
 */
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, ShieldAlert, Sparkles, User, Shield, Loader2 } from "lucide-react";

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

  const fillDemo = (role: "student" | "admin") => {
    if (role === "admin") {
      setEmail("admin@sikshalive.in");
      setPassword("admin123");
    } else {
      setEmail("student@sikshalive.in");
      setPassword("student123");
    }
    setError(null);
  };

  return (
    <div className="bg-[#0B1528] border border-slate-700/80 py-8 px-6 shadow-2xl rounded-3xl sm:px-10 space-y-6">
      {error && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center space-x-2.5 text-xs text-red-300">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="mt-1.5 block w-full px-4 py-2.5 bg-[#070D1A] border border-slate-700 rounded-2xl text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#4B41E1] focus:border-transparent transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 block w-full px-4 py-2.5 bg-[#070D1A] border border-slate-700 rounded-2xl text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#4B41E1] focus:border-transparent transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex justify-center items-center py-3 px-4 rounded-2xl shadow-md text-xs font-headline font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 transition"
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

      {/* 1-Click Demo Profile Switcher */}
      <div className="pt-4 border-t border-slate-700/80">
        <div className="flex items-center space-x-1 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>1-Click Quick Demo Profiles</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => fillDemo("student")}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <User className="w-3.5 h-3.5 text-indigo-400" />
            <span>Student Demo</span>
          </button>

          <button
            type="button"
            onClick={() => fillDemo("admin")}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Admin Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#070235] text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link href="/" className="inline-flex items-center space-x-2.5">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white flex items-center justify-center font-headline font-bold text-base shadow-sm">
            SL
          </span>
          <span className="font-headline font-black text-2xl text-white">
            Siksha<span className="text-[#4B41E1]">Live</span>
          </span>
        </Link>
        <h2 className="font-headline font-extrabold text-xl text-white tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="text-xs text-slate-400">
          Or{" "}
          <Link href="/register" className="font-semibold text-amber-400 hover:text-amber-300">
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
