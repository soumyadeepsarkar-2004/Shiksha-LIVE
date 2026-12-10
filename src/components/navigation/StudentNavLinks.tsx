/**
 * @module src/components/navigation/StudentNavLinks.tsx
 * @description Pathname-aware navigation links for the Student Portal header (desktop & mobile).
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StudentNavLinks({
  variant,
}: {
  variant: "desktop" | "mobile";
}) {
  const pathname = usePathname() || "/dashboard";

  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isCourses = pathname === "/courses" || pathname.startsWith("/courses/");
  const isProfile = pathname === "/profile";

  if (variant === "mobile") {
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <Link
          href="/dashboard"
          prefetch
          className={`px-3.5 py-2 min-h-[36px] inline-flex items-center rounded-full whitespace-nowrap transition ${
            isDashboard
              ? "bg-[#084036] text-white font-semibold"
              : "bg-white border border-[#E6E8E0] text-[#084036]"
          }`}
        >
          Dashboard
        </Link>
        <Link
          href="/courses"
          prefetch
          className={`px-3.5 py-2 min-h-[36px] inline-flex items-center rounded-full whitespace-nowrap transition ${
            isCourses
              ? "bg-[#084036] text-white font-semibold"
              : "bg-white border border-[#E6E8E0] text-[#084036]"
          }`}
        >
          Catalog
        </Link>
        <Link
          href="/profile"
          prefetch
          className={`px-3.5 py-2 min-h-[36px] inline-flex items-center rounded-full whitespace-nowrap transition ${
            isProfile
              ? "bg-[#084036] text-white font-semibold"
              : "bg-white border border-[#E6E8E0] text-[#084036]"
          }`}
        >
          Profile
        </Link>
      </div>
    );
  }

  return (
    <nav className="hidden xl:flex items-center space-x-1 shrink-0" aria-label="Student navigation">
      <Link
        href="/dashboard"
        prefetch
        className={`px-2.5 py-2 text-xs transition whitespace-nowrap border-b-2 ${
          isDashboard
            ? "font-semibold text-[#084036] border-[#084036]"
            : "font-medium text-[#4B5B56] border-transparent hover:text-[#084036]"
        }`}
      >
        In Progress
      </Link>
      <Link
        href="/courses"
        prefetch
        className={`px-2.5 py-2 text-xs transition whitespace-nowrap border-b-2 ${
          isCourses
            ? "font-semibold text-[#084036] border-[#084036]"
            : "font-medium text-[#4B5B56] border-transparent hover:text-[#084036]"
        }`}
      >
        Browse Catalog
      </Link>
      <Link
        href="/profile"
        prefetch
        className={`px-2.5 py-2 text-xs transition whitespace-nowrap border-b-2 ${
          isProfile
            ? "font-semibold text-[#084036] border-[#084036]"
            : "font-medium text-[#4B5B56] border-transparent hover:text-[#084036]"
        }`}
      >
        Accomplishments
      </Link>
    </nav>
  );
}
