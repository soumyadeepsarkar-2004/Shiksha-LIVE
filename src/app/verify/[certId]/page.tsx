/**
 * @module src/app/verify/[certId]/page.tsx
 * @description Public credential authenticity lookup page for employers and universities.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { verifyCertificate } from "@/services/certificate.service";
import { ShieldCheck, ShieldAlert, Award, ArrowRight, CheckCircle2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import { buildOgImagePath } from "@/lib/og-url";

export async function generateMetadata({
  params,
}: {
  params: { certId: string };
}): Promise<Metadata> {
  const verified = await verifyCertificate(params.certId);
  if (!verified) {
    return {
      title: "Certificate Verification | SikshaLive",
      description: "Verify the authenticity of any SikshaLive digital skill credential.",
    };
  }

  const durationSuffix = verified.durationLabel ? ` (${verified.durationLabel})` : "";
  const title = `${verified.recipientName} — ${verified.courseTitle}${durationSuffix} | SikshaLive Verified`;
  const description = `Verified SikshaLive completion certificate awarded to ${verified.recipientName} with ${verified.scorePct}% in cohort ${verified.batchTag}.`;
  const ogImage = buildOgImagePath({
    kicker: "VERIFIED SKILL CERTIFICATE",
    headline: verified.courseTitle,
    subtitle: `Awarded to ${verified.recipientName} • ${verified.scorePct}% on proctored final exam`,
    pills: [
      `Cohort: ${verified.batchTag}`,
      ...(verified.durationLabel ? [`Duration: ${verified.durationLabel}`] : []),
      `ID: ${verified.certificateCode}`,
    ],
    footerLeft: "SikshaLive Cryptographic Credential Registry",
    footerRight: `siksha-live.vercel.app/verify/${verified.certificateCode}`,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function VerifyCertificatePage({
  params,
}: {
  params: { certId: string };
}) {
  const verifiedData = await verifyCertificate(params.certId);

  const udyamNumber = process.env.NEXT_PUBLIC_UDYAM_REG_NO;

  return (
    <div className="min-h-screen bg-[#F3F2E7] text-[#084036] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto w-full space-y-6">
        {/* Top Brand Link */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <SikshaLogo variant="light" size="lg" subtitle="Cryptographic Credential Registry" />
          </div>
        </div>

        {verifiedData ? (
          <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3.5 pb-6 border-b border-[#E6E8E0]">
              <div className="w-12 h-12 rounded-2xl bg-[#8EF3B8]/50 border border-[#084036]/15 text-[#084036] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#084036] bg-[#8EF3B8] px-3 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>AUTHENTIC &amp; DIGITALLY VERIFIED</span>
                </span>
                <h3 className="font-headline font-semibold text-lg text-[#084036] mt-1">
                  Professional Skill Completion Certificate
                </h3>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-[#FAFBF8] border border-[#E6E8E0] p-4 rounded-2xl space-y-1">
                <span className="text-[10px] text-[#6D7D77] uppercase tracking-wider block font-semibold">
                  Recipient
                </span>
                <span className="text-lg font-headline font-semibold text-[#084036] block">
                  {verifiedData.recipientName}
                </span>
              </div>

              <div className="bg-[#FAFBF8] border border-[#E6E8E0] p-4 rounded-2xl space-y-1">
                <span className="text-[10px] text-[#6D7D77] uppercase tracking-wider block font-semibold">
                  Completed Program
                </span>
                <span className="text-base font-headline font-semibold text-[#084036] block">
                  {verifiedData.courseTitle}
                </span>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="inline-block text-[10px] font-semibold px-3 py-0.5 rounded-full bg-[#F3F2E7] text-[#084036] border border-[#E6E8E0]">
                    Cohort: {verifiedData.batchTag}
                  </span>
                  {verifiedData.durationLabel && (
                    <span className="inline-block text-[10px] font-semibold px-3 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] border border-[#A7EBC0]">
                      Duration: {verifiedData.durationLabel}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FAFBF8] border border-[#E6E8E0] p-4 rounded-2xl space-y-1">
                  <span className="text-[10px] text-[#6D7D77] uppercase tracking-wider block font-semibold">
                    Exam Score
                  </span>
                  <span className="text-xl font-headline font-semibold text-[#084036]">
                    {verifiedData.scorePct}%
                  </span>
                </div>

                <div className="bg-[#FAFBF8] border border-[#E6E8E0] p-4 rounded-2xl space-y-1">
                  <span className="text-[10px] text-[#6D7D77] uppercase tracking-wider block font-semibold">
                    Issued Date
                  </span>
                  <span className="text-xs font-semibold text-[#084036]">
                    {new Date(verifiedData.issuedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] text-[11px] text-[#4B5B56] space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>Issuing Body: <strong className="text-[#084036]">SikshaLive Academic Council</strong></span>
                  {udyamNumber && (
                    <span className="font-mono text-[#084036] font-semibold">
                      Udyam MSME: {udyamNumber}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-[#6D7D77]">
                  Proctored assessment &amp; NCrF-ready evaluation ledger entry verified via PostgreSQL immutable registry.
                </p>
              </div>

              <div className="pt-2 text-center text-[#6D7D77] font-mono text-xs">
                Validation Hash: <strong className="text-[#084036]">{verifiedData.certificateCode}</strong>
              </div>
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/courses"
                className="btn-forest px-5 py-2.5 text-xs gap-1.5"
              >
                <span>Explore SikshaLive Programs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-red-200 shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] rounded-3xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h3 className="font-headline font-semibold text-xl text-[#084036]">
              Unverified or Invalid Credential
            </h3>
            <p className="text-xs text-[#4B5B56] max-w-sm mx-auto">
              No authentic credential found with certificate code &quot;{params.certId}&quot;. Please verify the URL or ID code.
            </p>
            <div className="pt-2">
              <Link
                href="/courses"
                className="btn-forest px-5 py-2.5 text-xs gap-1.5"
              >
                <span>Browse Valid Batches</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
