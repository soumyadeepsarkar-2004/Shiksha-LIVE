/**
 * @module src/app/(student)/layout.tsx
 * @description Coursera-style global navigation header, Explore dropdown, search bar, and session controls.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import {
  LogOut,
  BookOpen,
  LayoutDashboard,
  Shield,
  Bell,
  Search,
  ChevronDown,
  Award,
  ExternalLink,
  Flame,
  GraduationCap,
} from "lucide-react";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      {/* Coursera-Style Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E1E6EB] text-[#1F1F1F] shadow-[0_1px_4px_rgba(0,0,0,0.05)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left Brand & Explore */}
          <div className="flex items-center space-x-6 sm:space-x-8">
            <Link href="/" className="flex items-center space-x-2 group shrink-0">
              <span className="font-headline font-black text-2xl tracking-tight text-[#0056D2]">
                Siksha<span className="text-[#002766]">Live</span>
              </span>
            </Link>

            {/* Coursera "Explore" Button */}
            <div className="hidden md:flex items-center space-x-3">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md border border-[#0056D2] text-[#0056D2] hover:bg-[#EBF3FF] text-xs font-bold transition"
              >
                <span>Explore</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Link>

              {/* Search Bar */}
              <div className="relative w-64 lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="What do you want to learn?"
                  className="w-full pl-9 pr-4 py-1.5 bg-[#F5F7FA] border border-[#E1E6EB] rounded-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] transition"
                  readOnly
                />
              </div>
            </div>

            {/* Nav Tabs */}
            <nav className="hidden lg:flex items-center space-x-1">
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-bold text-[#0056D2] border-b-2 border-[#0056D2] transition"
              >
                In Progress
              </Link>
              <Link
                href="/courses"
                className="px-3 py-2 text-xs font-semibold text-[#5E5E5E] hover:text-[#1F1F1F] transition"
              >
                Browse Catalog
              </Link>
              <Link
                href="/dashboard"
                className="px-3 py-2 text-xs font-semibold text-[#5E5E5E] hover:text-[#1F1F1F] transition"
              >
                Accomplishments
              </Link>
            </nav>
          </div>

          {/* Right User Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
            {/* Gamified Live Streak Pill */}
            <div className="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-[11px]">
              <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
              <span>14 Days Learning Streak</span>
            </div>

            {/* Notifications */}
            <button
              aria-label="Notifications"
              className="p-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0056D2]" />
            </button>

            {session ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-[#E1E6EB]">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#0056D2]/20">
                    {session.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-900 leading-tight">
                      {session.fullName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {session.role === "ADMIN" ? "Faculty Admin" : "Enrolled Learner"}
                    </span>
                  </div>
                </div>

                {session.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center space-x-1 text-xs font-bold px-3 py-1.5 bg-[#002766] hover:bg-slate-900 text-white rounded-md transition"
                  >
                    <Shield className="w-3 h-3 text-amber-400" />
                    <span>Admin Studio</span>
                  </Link>
                )}

                <form action="/api/auth/logout" method="POST">
                  <button
                    type="submit"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition"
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
                  className="text-xs font-bold text-[#0056D2] hover:underline px-2.5 py-1.5"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold px-3.5 py-1.5 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white transition shadow-sm"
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
