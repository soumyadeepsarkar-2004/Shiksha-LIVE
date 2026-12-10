/**
 * @module src/components/student/ReferralShareCard.tsx
 * @description Student Campus Ambassador & Refer-and-Earn share card for inviting classmates via link, WhatsApp, or LinkedIn.
 */
"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Gift, Share2, Users, Sparkles } from "lucide-react";

interface ReferralShareCardProps {
  referralCode: string;
  referralsCount: number;
  originUrl?: string;
}

export default function ReferralShareCard({
  referralCode,
  referralsCount,
  originUrl = "https://sikshalive.online",
}: ReferralShareCardProps) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState(originUrl.replace(/\/$/, ""));

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);
  const inviteUrl = `${origin}/register?ref=${encodeURIComponent(referralCode)}`;
  const bonusXp = referralsCount * 50;

  const whatsappText = `Join me on SikshaLive for structured 1st-year college cohorts, Daily Practice Problems (DPP), AI Study Copilot, and verifiable certificates!\n\nSign up free using my Campus Invite (${referralCode}): ${inviteUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(inviteUrl)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="referral"
      className="rounded-3xl bg-gradient-to-br from-[#F4F3E8] via-[#FAFBF8] to-[#E7FCEB] border border-[#DCE5DD] p-6 sm:p-7 shadow-sm space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-semibold uppercase tracking-wider">
              <Gift className="w-3.5 h-3.5" />
              <span>Campus Refer &amp; Earn</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0] text-[#084036] text-[10px] font-semibold">
              <Sparkles className="w-3 h-3 text-[#147A65]" />
              <span>+50 XP per Classmate • Weekly Top 3 Earn 100% Pro Coupons</span>
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-headline font-semibold text-[#084036] tracking-tight">
            Invite your college batchmates &amp; climb the Weekly Sprint
          </h3>
          <p className="text-xs text-[#4B5B56] leading-relaxed">
            Share your personal Campus Ambassador invite link in hostel, branch, or study WhatsApp groups. Every student who registers gives you <strong>+50 XP</strong> toward weekly Pro Cohort scholarships.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white border border-[#E6E8E0] rounded-2xl px-4 py-3 text-center min-w-[110px]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77] block">
              Classmates
            </span>
            <div className="text-xl font-headline font-semibold text-[#084036] flex items-center justify-center gap-1.5 mt-0.5">
              <Users className="w-4 h-4 text-[#147A65]" />
              <span>{referralsCount}</span>
            </div>
          </div>

          <div className="bg-[#084036] text-white rounded-2xl px-4 py-3 text-center min-w-[110px]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8EF3B8] block">
              Referral XP
            </span>
            <div className="text-xl font-headline font-semibold text-white mt-0.5">
              +{bonusXp} XP
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
        <div className="flex-1 flex items-center justify-between gap-2 bg-white border border-[#E6E8E0] rounded-full pl-4 pr-1.5 py-1.5 min-w-0">
          <span className="text-xs font-mono text-[#084036] truncate">{inviteUrl}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-forest px-4 py-2 min-h-[36px] text-xs gap-1.5 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#8EF3B8]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied!" : "Copy Invite"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-full bg-[#8EF3B8] hover:bg-[#74E9A5] text-[#084036] text-xs font-semibold transition shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share on WhatsApp</span>
          </a>
          <a
            href={linkedinHref}
            target="_blank"
            rel="noreferrer"
            className="flex-1 sm:flex-none btn-outline-forest px-4 py-2.5 min-h-[40px] text-xs gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </section>
  );
}
