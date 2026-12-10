/**
 * @module src/app/ambassadors/page.tsx
 * @description Public 1st-Year Campus Ambassador & Class Representative Partner Portal.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import SikshaLogo from "@/components/brand/SikshaLogo";
import AmbassadorApplyForm from "@/components/outreach/AmbassadorApplyForm";
import { ArrowLeft, Award, Gift, ShieldCheck, Trophy, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Campus Ambassador Program (1st-Year CRs & Club Leads) | SikshaLive",
  description:
    "Partner with SikshaLive at your college campus. Earn Pro cohort scholarship coupons, +50 XP per classmate invite, and MSME-registered leadership credentials.",
};

const PERKS = [
  {
    icon: Gift,
    title: "100% Free Pro Cohort Coupons",
    desc: "Active Class Representatives & club leads unlock free Pro batch access coupons for themselves and merit discounts for their batchmates.",
  },
  {
    icon: Trophy,
    title: "+50 XP Weekly Campus Sprint",
    desc: "Every classmate who registers using your /dashboard#referral invite link adds +50 XP toward the Weekly Top 10 Scholarship Board.",
  },
  {
    icon: Award,
    title: "MSME (Udyam) Verified Credentials",
    desc: "Earn completion certificates backed by our Udyam-registered platform with public employer verification URLs and LinkedIn autofill.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Spam — Peer-First Growth",
    desc: "Share curated YouTube study playlists, Sunday Free Live Masterclasses, and pre-exam PYQ marathons directly with peers who need them.",
  },
];

export default async function CampusAmbassadorsPage() {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <SikshaLogo variant="light" size="md" subtitle="Campus Partners" />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session ? "/dashboard" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{session ? "Back to Dashboard" : "Back to Home"}</span>
              <span className="sm:hidden">{session ? "Dashboard" : "Home"}</span>
            </Link>
            <Link href="/leaderboard" className="btn-forest px-3.5 sm:px-4 py-2 text-xs whitespace-nowrap">
              <span className="hidden sm:inline">Campus Leaderboard</span>
              <span className="sm:hidden">Leaderboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
                <Users className="w-3.5 h-3.5" />
                <span>1st-Year Campus Ambassador Network</span>
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-semibold tracking-tight leading-tight">
                Bring Structured Learning to Your College Batch
              </h1>
              <p className="text-sm sm:text-base text-[#4B5B56] leading-relaxed max-w-2xl">
                Represent SikshaLive in your branch or coding society. Help 1st-year classmates move from scattered YouTube playlists to topic-wise quizzes, AI study help, Sunday live sessions, and verifiable certifications.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PERKS.map((perk) => {
                const Icon = perk.icon;
                return (
                  <div
                    key={perk.title}
                    className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#147A65]" />
                    </div>
                    <h2 className="text-sm font-headline font-semibold text-[#084036]">
                      {perk.title}
                    </h2>
                    <p className="text-xs text-[#4B5B56] leading-relaxed">{perk.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#147A65] block">
                  Already Signed Up?
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#084036]">
                  Every registered student already has an active Campus Invite link on their Dashboard.
                </p>
              </div>
              <Link
                href={session ? "/dashboard#referral" : "/register"}
                className="btn-outline-forest px-4 py-2.5 text-xs shrink-0 whitespace-nowrap"
              >
                {session ? "Open Invite Card" : "Sign Up Free"}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AmbassadorApplyForm
              initialName={session?.fullName || ""}
              initialEmail={session?.email || ""}
              isAuthenticated={Boolean(session)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
