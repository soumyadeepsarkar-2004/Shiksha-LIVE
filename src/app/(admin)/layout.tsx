/**
 * @module src/app/(admin)/layout.tsx
 * @description Admin Studio navigation layout with strict ADMIN session guard and dark midnight sapphire glass system.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import SikshaLogo from "@/components/brand/SikshaLogo";
import LogoutButton from "@/components/navigation/LogoutButton";
import NotificationBell from "@/components/navigation/NotificationBell";
import { LayoutDashboard, Users, ExternalLink, Plus, ShieldCheck, MessageSquareText } from "lucide-react";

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
    <div className="min-h-screen flex flex-col text-white">
      {/* Admin Studio Frosted Glass Header */}
      <header className="sticky top-0 z-40 glass-nav text-white no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-6 sm:space-x-8">
            <SikshaLogo
              variant="dark"
              size="md"
              badge="Studio"
              subtitle="Curriculum Architect"
              href="/admin"
            />

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/admin"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-white/10 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-sky-400" />
                <span>Overview &amp; KPIs</span>
              </Link>
              <Link
                href="/admin/courses/new"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <Plus className="w-4 h-4 text-sky-400" />
                <span>New Course</span>
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Student Ledger</span>
              </Link>
              <Link
                href="/admin/queries"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <MessageSquareText className="w-4 h-4 text-sky-400" />
                <span>Query Panel</span>
              </Link>
              <Link
                href="/admin/operations"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Operations</span>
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

            <div className="flex items-center space-x-3 pl-3 border-l border-white/15">
              <NotificationBell />
              <div className="hidden sm:block text-right">
                <span className="text-xs font-bold block leading-none">{session.fullName}</span>
                <span className="text-[10px] text-sky-300 uppercase tracking-wider font-semibold">
                  Administrator
                </span>
              </div>
              <LogoutButton className="text-slate-400 hover:text-red-400 hover:bg-white/10" />
            </div>
          </div>
        </div>

        {/* Mobile Admin Quick Navigation Strip */}
        <div className="md:hidden border-t border-white/[0.08] px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] font-semibold">
          <Link
            href="/admin"
            className="px-3 py-1 rounded-full glass-subtle text-sky-300 whitespace-nowrap"
          >
            Overview
          </Link>
          <Link
            href="/admin/courses/new"
            className="px-3 py-1 rounded-full glass-subtle text-slate-200 whitespace-nowrap"
          >
            New Course
          </Link>
          <Link
            href="/admin/students"
            className="px-3 py-1 rounded-full glass-subtle text-emerald-300 whitespace-nowrap"
          >
            Student Ledger
          </Link>
          <Link
            href="/admin/queries"
            className="px-3 py-1 rounded-full glass-subtle text-sky-300 whitespace-nowrap"
          >
            Query Panel
          </Link>
          <Link
            href="/admin/operations"
            className="px-3 py-1 rounded-full glass-subtle text-indigo-300 whitespace-nowrap"
          >
            Operations
          </Link>
          <Link
            href="/dashboard"
            target="_blank"
            className="px-3 py-1 rounded-full glass-subtle text-slate-300 whitespace-nowrap"
          >
            Student View
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
