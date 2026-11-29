/**
 * @module src/app/(student)/layout.tsx
 * @description Common student navigation shell, brand header, and session controls.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { LogOut, BookOpen, LayoutDashboard, Shield, Award } from "lucide-react";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Student Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#1E1B4B] border-b border-indigo-900 text-white shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm">SL</span>
              <span className="font-extrabold text-lg text-white tracking-tight">Siksha<span className="text-amber-400">Live</span></span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Batches & Catalog</span>
              </Link>
              {session && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                  <span>My Learning</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            {session ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-white leading-tight">{session.fullName}</span>
                  <span className="text-[10px] text-amber-300 font-medium">{session.role}</span>
                </div>

                {session.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center space-x-1 text-xs font-bold px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-sm transition"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin Studio</span>
                  </Link>
                )}

                <form action="/api/auth/logout" method="POST">
                  <button
                    type="submit"
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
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
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition"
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
