/**
 * @module src/app/(student)/layout.tsx
 * @description Coursera-style global navigation header, Explore dropdown, search bar, and session controls.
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
    <div className="min-h-screen flex flex-col bg-[#050B1E] text-white selection:bg-[#0056D2] selection:text-white relative">
      {/* Translucent Glass Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#050B1E]/85 backdrop-blur-xl border-b border-white/[0.08] text-white shadow-lg no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left Brand & Explore */}
          <div className="flex items-center space-x-6 sm:space-x-8">
            <SikshaLogo variant="dark" size="md" subtitle="Student Portal" href="/dashboard" />

            {/* Coursera "Explore" Button */}
            <div className="hidden md:flex items-center space-x-3">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-sky-400/30 text-sky-300 hover:bg-sky-500/10 text-xs font-bold transition backdrop-blur-md"
              >
                <span>Explore</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>

              {/* Search Bar */}
              <form action="/courses" method="GET" className="relative w-64 lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  name="q"
                  placeholder="What do you want to learn?"
                  className="w-full pl-9 pr-4 py-1.5 bg-white/[0.04] border border-white/10 rounded-full text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition"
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
          <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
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
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
