/**
 * @module src/app/(student)/layout.tsx
 * @description SikshaLive global navigation header, Explore catalog dropdown, search bar, and session controls.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SikshaLogo from "@/components/brand/SikshaLogo";
import NotificationBell from "@/components/navigation/NotificationBell";
import LogoutButton from "@/components/navigation/LogoutButton";
import {
  BookOpen,
  LayoutDashboard,
  Shield,
  Search,
  ChevronDown,
  Award,
  ExternalLink,
  Flame,
  GraduationCap,
  Sparkles,
} from "lucide-react";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  const enrollmentCount = session
    ? await prisma.enrollment.count({
        where: { userId: session.sub },
      })
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF8] text-[#084036] selection:bg-[#8EF3B8] selection:text-[#084036] relative">
      {/* Frosted Warm Editorial Navigation Header */}
      <header className="sticky top-0 z-40 glass-nav text-[#084036] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left Brand & Explore */}
          <div className="flex items-center space-x-3 lg:space-x-5 min-w-0">
            <SikshaLogo variant="light" size="md" subtitle="Student Portal" href="/dashboard" />

            {/* Explore Button */}
            <div className="hidden md:flex items-center space-x-2.5 shrink-0">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-[#084036]/20 bg-white text-[#084036] hover:bg-[#F3F2E7] text-xs font-medium transition whitespace-nowrap"
              >
                <span>Explore</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>

              {/* Compact Header Search Pill */}
              <form
                action="/courses"
                method="GET"
                className="relative flex items-center w-52 xl:w-64 bg-white border border-[#E6E8E0] focus-within:border-[#084036] focus-within:ring-2 focus-within:ring-[#8EF3B8]/40 rounded-full pl-3 pr-1 py-1 transition"
              >
                <Search className="w-3.5 h-3.5 text-[#6D7D77] shrink-0 mr-2 pointer-events-none" />
                <input
                  type="text"
                  name="q"
                  placeholder="Search cohorts..."
                  aria-label="Search cohorts"
                  className="flex-1 min-w-0 bg-transparent text-xs text-[#084036] placeholder:text-[#6D7D77] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Submit course search"
                  className="w-6 h-6 rounded-full bg-[#084036] text-[#8EF3B8] hover:bg-[#052E27] flex items-center justify-center shrink-0 transition"
                >
                  <Search className="w-3 h-3" />
                </button>
              </form>
            </div>

            {/* Nav Tabs */}
            <nav className="hidden xl:flex items-center space-x-1 shrink-0">
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-semibold text-[#084036] border-b-2 border-[#084036] transition whitespace-nowrap"
              >
                In Progress
              </Link>
              <Link
                href="/courses"
                className="px-3 py-2 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
              >
                Browse Catalog
              </Link>
              <Link
                href="/dashboard#accomplishments"
                className="px-3 py-2 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
              >
                Accomplishments
              </Link>
            </nav>
          </div>

          {/* Right User Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Mint Cohort Pill (Shown ONLY when the signed-in user has at least 1 active enrollment) */}
            {session && enrollmentCount > 0 && (
              <div className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#8EF3B8]/60 border border-[#084036]/10 text-[#084036] font-semibold text-[11px] whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-[#084036]" />
                <span>
                  {enrollmentCount === 1
                    ? "Active Cohort Member"
                    : `${enrollmentCount} Active Cohorts`}
                </span>
              </div>
            )}

            {/* Notifications (Only fetch for signed-in accounts) */}
            {session && <NotificationBell />}

            {session ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-[#E6E8E0]">
                <Link
                  href="/profile"
                  title="View Account Profile & Settings"
                  className="flex items-center space-x-2.5 hover:opacity-90 transition group"
                >
                  <div className="w-8 h-8 rounded-full bg-[#084036] text-[#8EF3B8] flex items-center justify-center font-semibold text-xs ring-2 ring-[#8EF3B8]/50 transition shadow-sm shrink-0">
                    {session.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-semibold text-[#084036] leading-tight group-hover:text-[#147A65] transition whitespace-nowrap">
                      {session.fullName}
                    </span>
                    <span className="text-[10px] text-[#6D7D77] font-medium whitespace-nowrap">
                      {session.role === "ADMIN"
                        ? "Faculty Admin"
                        : enrollmentCount > 0
                        ? "Enrolled Learner"
                        : "Registered Learner"}
                    </span>
                  </div>
                </Link>

                <LogoutButton className="text-[#4B5B56] hover:text-red-600 hover:bg-red-50" />
              </div>
            ) : (
              <div className="flex items-center space-x-2 shrink-0">
                <Link
                  href="/login"
                  className="text-xs font-medium text-[#084036] hover:text-[#147A65] px-2.5 py-1.5 whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="btn-mint text-xs px-4 py-1.5 whitespace-nowrap"
                >
                  Try for free
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Quick Navigation Strip */}
        <div className="md:hidden border-t border-[#E6E8E0] bg-[#F3F2E7]/85 px-3 py-2 flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/dashboard"
              className="px-3 py-1 rounded-full bg-[#084036] text-white whitespace-nowrap"
            >
              Dashboard
            </Link>
            <Link
              href="/courses"
              className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
            >
              Catalog
            </Link>
            <Link
              href="/profile"
              className="px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-[#084036] whitespace-nowrap"
            >
              Profile
            </Link>
          </div>
          <form
            action="/courses"
            method="GET"
            className="flex items-center flex-1 min-w-[140px] bg-white border border-[#E6E8E0] focus-within:border-[#084036] rounded-full pl-2.5 pr-1 py-0.5 transition"
          >
            <Search className="w-3 h-3 text-[#6D7D77] shrink-0 mr-1.5 pointer-events-none" />
            <input
              type="text"
              name="q"
              placeholder="Search cohorts..."
              aria-label="Search cohorts"
              className="flex-1 min-w-0 bg-transparent text-[11px] text-[#084036] placeholder:text-[#6D7D77] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="w-5 h-5 rounded-full bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0"
            >
              <Search className="w-2.5 h-2.5" />
            </button>
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
