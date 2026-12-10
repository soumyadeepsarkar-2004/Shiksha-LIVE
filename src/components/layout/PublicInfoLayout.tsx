/**
 * @module src/components/layout/PublicInfoLayout.tsx
 * @description Shared editorial chrome (sticky navbar + compact Forest Teal footer) for public Trust, Verify, Contact, and Policy pages.
 */
import Link from "next/link";
import SikshaLogo from "@/components/brand/SikshaLogo";
import { ArrowLeft, Award } from "lucide-react";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";

interface PublicInfoLayoutProps {
  subtitle: string;
  children: React.ReactNode;
}

export default function PublicInfoLayout({ subtitle, children }: PublicInfoLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 shrink">
            <SikshaLogo variant="light" size="md" subtitle={subtitle} />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-5 shrink-0">
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#4B5B56]">
              <Link href="/courses" className="hover:text-[#084036] transition">
                Courses
              </Link>
              <Link href="/verify" className="hover:text-[#084036] transition">
                Verify Certificate
              </Link>
              <Link href="/contact" className="hover:text-[#084036] transition">
                Contact &amp; Feedback
              </Link>
            </nav>
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[38px] text-xs font-medium text-[#4B5B56] hover:text-[#084036] whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </Link>
            <Link href="/courses" className="btn-forest px-3 sm:px-4 py-2 min-h-[38px] text-xs whitespace-nowrap shrink-0">
              <span className="hidden sm:inline">Explore&nbsp;</span>
              <span>Courses</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#084036] text-white border-t border-[#1A6354] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#C9E5DC]">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2">
            <span>&copy; SikshaLive {new Date().getFullYear()}</span>
            <span className="text-white/25">&bull;</span>
            <Link href="/verify" className="py-1.5 hover:text-[#8EF3B8] transition">
              Verify Certificate
            </Link>
            <Link href="/contact" className="py-1.5 hover:text-[#8EF3B8] transition">
              Contact &amp; Feedback
            </Link>
            <Link href="/privacy" className="py-1.5 hover:text-[#8EF3B8] transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="py-1.5 hover:text-[#8EF3B8] transition">
              Terms of Use
            </Link>
            <Link href="/refund-policy" className="py-1.5 hover:text-[#8EF3B8] transition">
              Refund Policy
            </Link>
            <span className="text-white/25">&bull;</span>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="py-1.5 hover:text-[#8EF3B8] transition">
              {SUPPORT_EMAIL}
            </a>
            <a href={`mailto:${OFFICIAL_EMAIL}`} className="py-1.5 hover:text-[#8EF3B8] transition">
              {OFFICIAL_EMAIL}
            </a>
          </div>

          <div className="inline-flex items-center gap-2 bg-white text-[#084036] px-3 py-1.5 rounded-lg text-[11px] font-semibold">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">
              {process.env.NEXT_PUBLIC_UDYAM_REG_NO
                ? `MSME Udyam (${process.env.NEXT_PUBLIC_UDYAM_REG_NO}) • SHA-256 Verified`
                : "MSME (Udyam) Registered • SHA-256 Verified"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
