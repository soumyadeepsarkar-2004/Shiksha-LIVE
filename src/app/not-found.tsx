/**
 * @module src/app/not-found.tsx
 * @description Branded global 404 Not Found recovery view across public and portal routes.
 */
import Link from "next/link";
import { Compass, ArrowLeft, BookOpen } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#FAFBF8] text-[#084036] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-[#E6E8E0] rounded-3xl p-8 sm:p-10 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7 text-[#147A65]" />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#8EF3B8]/60 text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
            404 • Page Not Found
          </span>
          <h1 className="font-headline font-semibold text-2xl sm:text-3xl text-[#084036] tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
            This link may have expired, moved, or points to an unpublished batch. You can jump right back into active cohorts or return home.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/" className="btn-outline-forest gap-1.5 px-5 py-2.5 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link href="/courses" className="btn-forest gap-1.5 px-5 py-2.5 text-xs">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Explore Cohorts</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
