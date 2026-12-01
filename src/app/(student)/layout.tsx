/**
 * @module src/app/(student)/layout.tsx
 * @description SikshaLive global navigation header, Explore catalog dropdown, search bar, and session controls.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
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

  return (
    <div className="min-h-screen flex flex-col text-white selection:bg-[#0056D2] selection:text-white relative">
      {/* Frosted Glass Navigation Header */}
      <header className="sticky top-0 z-40 glass-nav text-white no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Brand & Explore */}
          <div className="flex items-center space-x-3 sm:space-x-6 lg:space-x-8 min-w-0">
            <SikshaLogo variant="dark" size="md" subtitle="Student Portal" href="/dashboard" />

            {/* Explore Button */}
            <div className="hidden md:flex items-center space-x-3">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-sky-400/30 text-sky-300 hover:bg-sky-500/10 text-xs font-bold transition backdrop-blur-md"
              >
                <span>Explore</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>

              {/* Search Bar */}
              <form action="/courses" method="GET" className="relative w-56 lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  name="q"
                  placeholder="What do you want to learn?"
                  className="w-full pl-9 pr-4 py-1.5 glass-input rounded-full text-xs"
                />
              </form>
            </div>

            {/* Nav Tabs */}
            <nav className="hidden lg:flex items-center space-x-1">
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-bold text-sky-400 border-b-2 border-sky-400 transition"
              >
                In Progress
              </Link>
              <Link
                href="/courses"
                className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
              >
                Browse Catalog
              </Link>
              <Link
                href="/dashboard#accomplishments"
                className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
              >
                Accomplishments
              </Link>
            </nav>
          </div>

          {/* Right User Actions */}
          <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
            {/* Gamified Live Streak Pill */}
            <div className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 font-bold text-[11px] shadow-[0_0_15px_rgba(56,189,248,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Active Cohort Member</span>
            </div>

            {/* Notifications */}
            <NotificationBell />

            {session ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-white/10">
                <Link
                  href="/profile"
                  title="View Account Profile & Settings"
                  className="flex items-center space-x-2.5 hover:opacity-90 transition group"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-sky-400 group-hover:from-blue-500 group-hover:to-sky-300 text-white flex items-center justify-center font-bold text-xs ring-2 ring-sky-400/30 transition shadow-sm">
                    {session.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-white leading-tight group-hover:text-sky-300 transition">
                      {session.fullName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {session.role === "ADMIN" ? "Faculty Admin" : "Enrolled Learner"}
                    </span>
                  </div>
                </Link>

                <LogoutButton className="text-slate-400 hover:text-red-400 hover:bg-white/10" />
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-xs font-bold text-slate-300 hover:text-white px-2.5 py-1.5"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-gradient-to-r from-sky-400 via-blue-600 to-indigo-600 hover:from-sky-300 hover:to-blue-700 text-white transition shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                >
                  Join for Free
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Quick Navigation Strip */}
        <div className="md:hidden border-t border-white/[0.08] px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] font-semibold">
          <Link
            href="/dashboard"
            className="px-3 py-1 rounded-full glass-subtle text-sky-300 whitespace-nowrap"
          >
            Dashboard
          </Link>
          <Link
            href="/courses"
            className="px-3 py-1 rounded-full glass-subtle text-slate-200 whitespace-nowrap"
          >
            Catalog
          </Link>
          <Link
            href="/profile"
            className="px-3 py-1 rounded-full glass-subtle text-slate-200 whitespace-nowrap"
          >
            Profile
          </Link>
          <form action="/courses" method="GET" className="relative flex-1 min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1.5 pointer-events-none" />
            <input
              type="text"
              name="q"
              placeholder="Search cohorts..."
              className="w-full pl-7 pr-3 py-1 glass-input rounded-full text-[11px]"
            />
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
