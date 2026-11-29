/**
 * @module src/app/(admin)/layout.tsx
 * @description Admin Studio navigation layout with strict ADMIN session guard.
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
  ArrowRight,
  ExternalLink,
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
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Admin Studio Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/admin" className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm">
                SL
              </span>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white">
                  SikshaLive <span className="text-amber-400">Admin Studio</span>
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/admin"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-400" />
                <span>Overview & KPIs</span>
              </Link>
              <Link
                href="/admin/courses/new"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
              >
                <BookOpen className="w-4 h-4 text-indigo-400" />
                <span>+ New Course</span>
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
              >
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Student Ledger</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/dashboard"
              target="_blank"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition"
            >
              <span>Student View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center space-x-3 border-l border-slate-700 pl-4">
              <span className="hidden sm:inline text-xs font-bold text-slate-300">
                {session.fullName}
              </span>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Main Admin Viewport */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
