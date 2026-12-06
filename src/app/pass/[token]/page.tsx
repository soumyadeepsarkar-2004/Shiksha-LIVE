/**
 * @module src/app/pass/[token]/page.tsx
 * @description Public tamper-proof verification showcase for a registered SikshaLive Scholar's
 * customized ID Card, emitting rich personalized Open Graph visual ID Card meta-images.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import SikshaLogo from "@/components/brand/SikshaLogo";
import {
  buildVerifiedIdCardOgPath,
  resolveScholarTier,
  verifyIdCardPassToken,
} from "@/lib/id-card-pass";
import { Award, ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

async function loadVerifiedPass(token: string) {
  const payload = await verifyIdCardPassToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.uid },
    select: {
      id: true,
      fullName: true,
      role: true,
      isPublicProfile: true,
      createdAt: true,
      _count: {
        select: {
          enrollments: true,
          certificates: true,
        },
      },
    },
  });

  if (!user) return null;

  const liveTier = resolveScholarTier({
    role: user.role,
    enrollmentCount: user._count.enrollments,
    certificateCount: user._count.certificates,
    selectedBatchTag: payload.courseId ? payload.cohortTag : null,
    cohortCertified: payload.tier === "alumni",
  });

  return {
    payload,
    user,
    liveTier,
  };
}

export async function generateMetadata({
  params,
}: {
  params: { token: string };
}): Promise<Metadata> {
  const verified = await loadVerifiedPass(params.token);
  if (!verified) {
    return {
      title: "Verified Scholar Pass | SikshaLive",
      description: "Verify official SikshaLive digital scholar credentials.",
    };
  }

  const { payload, liveTier } = verified;
  const title = `${payload.fullName} — ${payload.roleTitle} (${payload.cohortTag}) | SikshaLive Verified ID`;
  const description = `${liveTier.tierLabel} digital identity pass verified by SikshaLive (${payload.serialCode}).`;
  const ogImage = buildVerifiedIdCardOgPath({
    name: payload.fullName,
    role: payload.roleTitle,
    cohort: payload.cohortTag,
    city: payload.cityLabel,
    serial: payload.serialCode,
    theme: payload.theme,
    tierLabel: liveTier.tierLabel,
    verified: true,
    passPath: `sikshalive.online/pass/${payload.serialCode.toLowerCase()}`,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

const THEME_STYLES = {
  forest: {
    card: "bg-[#084036] text-white border-[#F5C451]",
    muted: "text-[#C9E5DC]",
    pill: "bg-[#8EF3B8] text-[#084036]",
    rolePill: "bg-[#12574A] text-[#8EF3B8]",
    avatar: "bg-[#115C4E] text-[#8EF3B8] border-[#F5C451]",
  },
  mint: {
    card: "bg-[#8EF3B8] text-[#084036] border-[#F5C451]",
    muted: "text-[#26594D]",
    pill: "bg-[#084036] text-white",
    rolePill: "bg-white text-[#084036]",
    avatar: "bg-white text-[#084036] border-[#F5C451]",
  },
  sand: {
    card: "bg-[#F3F2E7] text-[#084036] border-[#F5C451]",
    muted: "text-[#4B5B56]",
    pill: "bg-[#084036] text-[#8EF3B8]",
    rolePill: "bg-[#E7FCEB] text-[#084036]",
    avatar: "bg-white text-[#084036] border-[#F5C451]",
  },
} as const;

export default async function VerifiedScholarPassPage({
  params,
}: {
  params: { token: string };
}) {
  const verified = await loadVerifiedPass(params.token);
  if (!verified) {
    notFound();
  }

  const { payload, user, liveTier } = verified;
  const style = THEME_STYLES[payload.theme];
  const initials = payload.fullName
    .split(/\s+/)
    .map((p) => p[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <SikshaLogo variant="light" size="md" subtitle="Verified Identity Registry" href="/" />
          <div className="flex items-center gap-2.5">
            <Link href="/id-card" className="btn-outline-forest px-4 py-2 text-xs">
              Create Your Pass
            </Link>
            <Link href="/courses" className="btn-forest px-4 py-2 text-xs">
              Explore Cohorts
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Visual Verified ID Card Showcase */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-8 h-9 bg-[#084036] border-x-2 border-[#8EF3B8] rounded-t-sm flex items-end justify-center">
            <div className="w-5 h-3 rounded-sm bg-[#CBD5E1] -mb-1.5 z-10 shadow-sm" />
          </div>
          <div
            className={`w-full max-w-sm rounded-3xl border-[3px] p-6 shadow-[0_24px_54px_-16px_rgba(8,64,54,0.32)] space-y-6 ${style.card}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-headline font-bold text-lg leading-tight">SikshaLive</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#F5C451]">
                  {liveTier.headerSubtitle}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${style.pill}`}>
                {payload.cohortTag}
              </span>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 py-2">
              <div className="relative">
                <div
                  className={`w-28 h-28 rounded-full border-4 flex items-center justify-center font-headline font-bold text-3xl ${style.avatar}`}
                >
                  {initials}
                </div>
                <div
                  title="Verified Registered Scholar"
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#F5C451] border-2 border-[#084036] text-[#084036] flex items-center justify-center shadow"
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <h1 className="font-headline font-bold text-2xl leading-tight">
                {payload.fullName}
              </h1>
              <span className={`px-4 py-1 rounded-full text-xs font-semibold ${style.rolePill}`}>
                {payload.roleTitle}
              </span>
              <p className={`text-xs ${style.muted}`}>{payload.cityLabel}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 text-[#084036] flex items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#147A65]">
                  Verified Pass Serial
                </span>
                <code className="font-mono font-bold text-sm">{payload.serialCode}</code>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7FCEB] border border-[#A7EBC0] text-[10px] font-bold text-[#084036]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#147A65]" />
                <span>VERIFIED ID</span>
              </span>
            </div>
          </div>
        </div>

        {/* Cryptographic Registry & Actions */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E7FCEB] border border-[#A7EBC0] text-xs font-semibold text-[#084036]">
            <ShieldCheck className="w-4 h-4 text-[#147A65]" />
            <span>Cryptographically Verified SikshaLive Identity Pass</span>
          </div>

          <h2 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036]">
            {payload.fullName} — {liveTier.tierLabel}
          </h2>
          {payload.courseTitle && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8EF3B8]/40 border border-[#68DA99] text-xs font-semibold text-[#084036]">
              <span>Verified Cohort Specialization: {payload.courseTitle} ({payload.cohortTag})</span>
            </div>
          )}
          <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
            This digital scholar pass is cryptographically signed by SikshaLive and linked directly to an active registered account ({user._count.enrollments} active cohort{user._count.enrollments === 1 ? "" : "s"}, {user._count.certificates} verified certificate{user._count.certificates === 1 ? "" : "s"}). Email addresses remain strictly private.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                Account Standing
              </span>
              <p className="text-sm font-semibold text-[#084036] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#147A65]" />
                <span>{liveTier.tierLabel}</span>
              </p>
            </div>
            <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                Member Since
              </span>
              <p className="text-sm font-semibold text-[#084036]">
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user.isPublicProfile && (
              <Link href={`/scholar/${user.id}`} className="btn-forest px-5 py-2.5 text-xs gap-1.5">
                <span>View Full Scholar Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <Link href="/register" className="btn-mint px-5 py-2.5 text-xs gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Claim Your Verified Scholar Pass</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
