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
    <div className="min-h-screen flex flex-col bg-[#FAFBF8] text-[#084036]">
      {/* Admin Studio Header */}
      <header className="sticky top-0 z-40 glass-nav text-[#084036] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-6 sm:space-x-8">
            <SikshaLogo
              variant="light"
              size="md"
              badge="Studio"
              subtitle="Curriculum Architect"
              href="/admin"
            />

            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/admin"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-full text-xs font-semibold text-[#084036] bg-[#F3F2E7] hover:bg-[#8EF3B8]/50 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-[#084036]" />
                <span>Overview &amp; KPIs</span>
              </Link>
              <Link
                href="/admin/courses/new"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-full text-xs font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <Plus className="w-4 h-4 text-[#147A65]" />
                <span>New Course</span>
              </Link>
              <Link
                href="/admin/students"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-full text-xs font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <Users className="w-4 h-4 text-[#147A65]" />
                <span>Student Ledger</span>
              </Link>
              <Link
                href="/admin/queries"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-full text-xs font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <MessageSquareText className="w-4 h-4 text-[#147A65]" />
                <span>Query Panel</span>
              </Link>
              <Link
                href="/admin/operations"
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-full text-xs font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <ShieldCheck className="w-4 h-4 text-[#147A65]" />
                <span>Operations</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <Link
              href="/dashboard"
              target="_blank"
              className="hidden sm:inline-flex btn-outline-forest space-x-1.5 text-xs px-3.5 py-1.5"
            >
              <span>Student View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center space-x-3 pl-3 border-l border-[#E6E8E0]">
              <NotificationBell />
              <div className="hidden sm:block text-right">
                <span className="text-xs font-semibold block leading-none text-[#084036]">{session.fullName}</span>
                <span className="text-[10px] text-[#147A65] uppercase tracking-wider font-semibold">
                  Administrator
                </span>
              </div>
              <LogoutButton className="text-[#4B5B56] hover:text-red-600 hover:bg-red-50" />
            </div>
          </div>
        </div>

        {/* Mobile Admin Quick Navigation Strip */}
        <div className="md:hidden border-t border-[#E6E8E0] bg-[#F3F2E7]/80 px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] font-medium">
          <Link
            href="/admin"
            className="px-3 py-1 rounded-full bg-[#084036] text-white whitespace-nowrap"
          >
            Overview
          </Link>
          <Link
            href="/admin/courses/new"
            className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
          >
            New Course
          </Link>
          <Link
            href="/admin/students"
            className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
          >
            Student Ledger
          </Link>
          <Link
            href="/admin/queries"
            className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
          >
            Query Panel
          </Link>
          <Link
            href="/admin/operations"
            className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
          >
            Operations
          </Link>
          <Link
            href="/dashboard"
            target="_blank"
            className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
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
