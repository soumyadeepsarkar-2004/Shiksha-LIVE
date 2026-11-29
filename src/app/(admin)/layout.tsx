/**
 * @module src/app/(admin)/layout.tsx
 * @description Admin Studio navigation layout with strict ADMIN session guard and Stitch tokens.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import {
  Shield,
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  ExternalLink,
  Plus,
  Sparkles,
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?redirect=/admin");
  }

  if (session.role !== "ADMIN") {
    redirect("/dashboard?error=unauthorized_admin_access");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF]">
      {/* Admin Studio Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#070235] border-b border-indigo-950 text-white shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6 sm:space-x-8">
            <Link href="/admin" className="flex items-center space-x-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4B41E1] to-amber-500 text-white flex items-center justify-center font-headline font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                SL
              </div>
              <div className="flex flex-col text-left">
                <span className="font-headline font-extrabold text-base tracking-tight text-white leading-tight">
                  Siksha<span className="text-amber-400">Live</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-none">
                  Admin &amp; Authoring Studio
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/admin"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-white/10 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-400" />
                <span>Overview &amp; KPIs</span>
              </Link>
              <Link
                href="/admin/courses/new"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <Plus className="w-4 h-4 text-[#4B41E1]" />
                <span>New Course</span>
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Student Ledger</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <Link
              href="/dashboard"
              target="_blank"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-1.5 rounded-xl border border-white/10 transition"
            >
              <span>Student View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center space-x-3 border-l border-indigo-950 pl-3">
              <span className="hidden sm:inline text-xs font-bold text-slate-200">
                {session.fullName}
              </span>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-white/10 transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
