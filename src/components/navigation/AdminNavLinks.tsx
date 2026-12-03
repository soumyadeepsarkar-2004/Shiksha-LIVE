/**
 * @module src/components/navigation/AdminNavLinks.tsx
 * @description Pathname-aware navigation pills for the Admin Studio header (desktop & mobile)
 * so the active indicator moves cleanly across Overview, New Course, Student Ledger, Query Panel, and Operations.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";

const ADMIN_NAV_ITEMS = [
  {
    href: "/admin",
    label: "Overview & KPIs",
    mobileLabel: "Overview",
    icon: LayoutDashboard,
    isActive: (pathname: string) =>
      pathname === "/admin" ||
      (pathname.startsWith("/admin/courses/") && pathname !== "/admin/courses/new"),
  },
  {
    href: "/admin/courses/new",
    label: "New Course",
    mobileLabel: "New Course",
    icon: Plus,
    isActive: (pathname: string) => pathname === "/admin/courses/new",
  },
  {
    href: "/admin/students",
    label: "Student Ledger",
    mobileLabel: "Student Ledger",
    icon: Users,
    isActive: (pathname: string) => pathname.startsWith("/admin/students"),
  },
  {
    href: "/admin/queries",
    label: "Query Panel",
    mobileLabel: "Query Panel",
    icon: MessageSquareText,
    isActive: (pathname: string) => pathname.startsWith("/admin/queries"),
  },
  {
    href: "/admin/operations",
    label: "Operations",
    mobileLabel: "Operations",
    icon: ShieldCheck,
    isActive: (pathname: string) => pathname.startsWith("/admin/operations"),
  },
];

export default function AdminNavLinks({
  variant,
}: {
  variant: "desktop" | "mobile";
}) {
  const pathname = usePathname() || "/admin";

  if (variant === "mobile") {
    return (
      <>
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              aria-current={active ? "page" : undefined}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-all duration-150 ${
                active
                  ? "bg-[#084036] text-white font-semibold shadow-sm"
                  : "bg-white border border-[#E6E8E0] text-[#084036] hover:bg-[#F3F2E7]"
              }`}
            >
              {item.mobileLabel}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <nav className="hidden md:flex items-center space-x-1" aria-label="Admin navigation">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.isActive(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs whitespace-nowrap transition-all duration-150 ${
              active
                ? "font-semibold text-[#084036] bg-[#F3F2E7] ring-1 ring-[#084036]/15 shadow-xs"
                : "font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7]/70"
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? "text-[#084036]" : "text-[#147A65]"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
