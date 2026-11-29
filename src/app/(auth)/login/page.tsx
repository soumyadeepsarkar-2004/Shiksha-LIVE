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
    <div className="bg-slate-800/90 border border-slate-700 py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
      {error && (
        <div className="mb-6 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center space-x-2.5 text-xs text-red-300">
          <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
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
            className="mt-1.5 block w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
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
            className="mt-1.5 block w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 transition"
        >
          <LogIn className="w-4 h-4 mr-2" />
          <span>{loading ? "Authenticating..." : "Sign In"}</span>
        </button>
      </form>

      {/* Quick Demo Credentials */}
      <div className="mt-6 pt-6 border-t border-slate-700/80">
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>One-Click Demo Profiles</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemo("student")}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 transition"
          >
            <User className="w-3.5 h-3.5 text-indigo-400" />
            <span>Student Demo</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("admin")}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-950 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 transition"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Admin Demo</span>
          </button>
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-slate-400">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-amber-400 hover:underline">
          Register as Student
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center space-x-2 text-2xl font-black text-white">
          <span className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">SL</span>
          <span>Siksha<span className="text-amber-400">Live</span></span>
        </Link>
        <h2 className="mt-4 text-2xl font-extrabold text-white tracking-tight">
          Sign In to Your Workspace
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter your student account or administrative credentials
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Suspense fallback={
          <div className="p-8 text-center text-slate-400 bg-slate-800 rounded-2xl flex items-center justify-center space-x-2">
            <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
            <span>Loading login...</span>
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
