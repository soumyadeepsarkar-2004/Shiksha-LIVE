/**
 * @module src/app/(student)/layout.tsx
 * @description Stitch-aligned student navigation shell, brand header, streak pill, and session controls.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import {
  LogOut,
  BookOpen,
  LayoutDashboard,
  Shield,
  Flame,
  Bell,
  Sparkles,
  HelpCircle,
  FileText,
  User,
} from "lucide-react";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF]">
      {/* Student Top Navigation Bar matching Stitch Design System */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)] text-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white flex items-center justify-center font-headline font-bold text-base shadow-sm group-hover:scale-105 transition-transform">
                SL
              </div>
              <div className="flex flex-col text-left">
                <span className="font-headline font-extrabold text-lg text-[#070235] tracking-tight leading-tight">
                  Siksha<span className="text-[#4B41E1]">Live</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">
                  Student Portal
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#4B41E1] bg-[#EFF4FF] transition"
              >
                <LayoutDashboard className="w-4 h-4 text-[#4B41E1]" />
                <span>My Learning</span>
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <BookOpen className="w-4 h-4 text-slate-500" />
                <span>Batch Catalog</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <FileText className="w-4 h-4 text-slate-500" />
                <span>Study Notes</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <HelpCircle className="w-4 h-4 text-slate-500" />
                <span>Doubts Forum</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Gamified Live Streak Badge */}
            <div className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-xs shadow-sm">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>14 Days Streak</span>
            </div>

            {/* Notification Bell */}
            <div className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </div>

            {session ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#1E1B4B] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#4B41E1]/20">
                    {session.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-900 leading-tight">
                      {session.fullName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {session.role === "ADMIN" ? "Lead Faculty & Admin" : "Enrolled Scholar"}
                    </span>
                  </div>
                </div>

                {session.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center space-x-1 text-xs font-bold px-3 py-1.5 bg-[#1E1B4B] hover:bg-indigo-950 text-white rounded-xl shadow-sm transition"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin Studio</span>
                  </Link>
                )}

                <form action="/api/auth/logout" method="POST">
                  <button
                    type="submit"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-xs font-semibold px-3 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[#4B41E1] hover:bg-indigo-700 text-white shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
