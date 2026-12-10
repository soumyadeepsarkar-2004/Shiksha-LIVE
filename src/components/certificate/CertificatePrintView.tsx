/**
 * @module src/components/certificate/CertificatePrintView.tsx
 * @description SikshaLive verified Course Certificate of Completion with frosted glass viewer stage
 * and crisp archival print formatting.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, ExternalLink, Share2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";
import MsmeUdyamSeal from "@/components/certificate/MsmeUdyamSeal";
import SocialShareToolkit from "@/components/social/SocialShareToolkit";
import { buildCertificateShareDefaults, SITE_ORIGIN } from "@/lib/social-share";

interface CertificateViewProps {
  certificate: {
    id: string;
    certificateCode: string;
    scorePct: number;
    issuedAt: string;
    user: {
      fullName: string;
      email?: string;
    };
    course: {
      id: string;
      title: string;
      batchTag: string;
      durationLabel?: string | null;
      slug: string;
    };
  };
}

export default function CertificatePrintView({ certificate }: CertificateViewProps) {
  const [origin, setOrigin] = useState<string>(SITE_ORIGIN);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const verifyUrl = `/verify/${certificate.certificateCode}`;
  const udyamNumber = process.env.NEXT_PUBLIC_UDYAM_REG_NO;

  const shareDefaults = useMemo(
    () =>
      buildCertificateShareDefaults({
        recipientName: certificate.user.fullName,
        courseTitle: certificate.course.title,
        batchTag: certificate.course.batchTag,
        durationLabel: certificate.course.durationLabel,
        scorePct: certificate.scorePct,
        certificateCode: certificate.certificateCode,
        issuedAt: certificate.issuedAt,
        origin,
      }),
    [certificate, origin]
  );

  return (
    <div className="min-h-screen bg-[#F3F2E7] py-8 px-4 sm:px-6 flex flex-col items-center justify-center print:bg-white print:p-0">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl bg-white border border-[#E6E8E0] shadow-sm rounded-2xl p-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 no-print">
        <Link
          href="/dashboard"
          className="w-full sm:w-auto btn-outline-forest px-4 py-2 text-xs space-x-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full sm:w-auto">
          <Link
            href={verifyUrl}
            target="_blank"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#084036] bg-[#8EF3B8]/50 hover:bg-[#8EF3B8] border border-[#084036]/15 px-3.5 py-2 rounded-full transition"
          >
            <ShieldCheck className="w-4 h-4 text-[#084036]" />
            <span>Public Verification</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <a
            href="#share-credential"
            className="btn-outline-forest space-x-1.5 text-xs px-3.5 py-2"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Credential</span>
          </a>

          <button
            onClick={() => window.print()}
            className="btn-forest space-x-1.5 text-xs px-4 py-2"
          >
            <Printer className="w-4 h-4" />
            <span>Download PDF / Print</span>
          </button>
        </div>
      </div>

      {/* SikshaLive Official Certificate (Archival Parchment framed in Deep Forest Border, Print-Ready) */}
      <div className="w-full max-w-4xl p-2 sm:p-3 rounded-3xl bg-[#084036] shadow-[0_24px_60px_-16px_rgba(8,64,54,0.3)] print:p-0 print:bg-transparent print:shadow-none">
        <div
          className="w-full bg-white text-[#084036] border-2 border-[#8EF3B8]/60 rounded-2xl p-6 sm:p-12 md:p-14 relative flex flex-col justify-between print:rounded-none print:border-[#084036]/30 print:shadow-none"
          style={{ minHeight: "520px" }}
        >
          {/* Top Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 sm:pb-8 border-b border-[#E6E8E0]">
            <SikshaLogo variant="light" size="lg" subtitle="Academic Faculty & Examinations" asLink={false} />

            <div className="sm:text-right space-y-1">
              <span className="text-xs text-[#6D7D77] block font-medium">Issue Date</span>
              <span className="text-xs font-semibold text-[#084036] block">{formattedDate}</span>
              {udyamNumber ? (
                <span className="text-[10px] font-mono text-[#147A65] block">
                  MSME Udyam: {udyamNumber}
                </span>
              ) : (
                <span className="text-[10px] font-mono text-[#147A65] block">
                  MSME (Udyam) Registered Issuer
                </span>
              )}
            </div>
          </div>

          {/* Certificate Centerpiece */}
          <div className="space-y-4 my-6 sm:my-8">
            <div className="space-y-1">
              <span className="inline-block text-[11px] font-semibold text-[#084036] bg-[#8EF3B8] px-3 py-0.5 rounded-full uppercase tracking-widest">
                PROFESSIONAL SKILL COMPLETION CERTIFICATE
              </span>
              <h2 className="text-xs text-[#4B5B56] font-medium pt-2">This is to certify that</h2>
            </div>

            {/* Recipient Full Name */}
            <div className="text-2xl sm:text-4xl font-headline font-semibold text-[#084036] tracking-tight break-words">
              {certificate.user.fullName}
            </div>

            <div className="space-y-2 max-w-2xl text-xs sm:text-sm text-[#4B5B56] leading-relaxed pt-1">
              <p>
                has successfully completed all required cohort lectures, practice modules, and achieved a score of{" "}
                <strong className="text-[#084036] font-semibold">{certificate.scorePct}%</strong> on the proctored final examination in:
              </p>
              <div className="text-lg sm:text-2xl font-headline font-semibold text-[#084036] pt-1">
                {certificate.course.title}
              </div>
              {certificate.course.durationLabel && (
                <div className="pt-0.5">
                  <span className="inline-flex items-center text-[11px] font-semibold px-3 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] border border-[#A7EBC0]">
                    Program Duration: {certificate.course.durationLabel}
                  </span>
                </div>
              )}
              <p className="text-xs text-[#6D7D77] italic">
                a structured skill &amp; cohort training program evaluated by the SikshaLive Academic Council.
              </p>
            </div>
          </div>

          {/* Signatures, MSME Seal & Verification Footer */}
          <div className="pt-6 sm:pt-8 border-t border-[#E6E8E0] grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-6 items-end">
            {/* Academic Signatory */}
            <div className="space-y-1">
              <div className="font-serif italic font-bold text-[#084036] text-sm">
                SikshaLive Academic Council
              </div>
              <div className="w-48 border-b border-[#084036]/30" />
              <span className="text-[11px] font-semibold text-[#084036] block">
                Office of Academic Assessment
              </span>
              <span className="text-[10px] text-[#6D7D77] block">
                Cohort Batch: {certificate.course.batchTag}
                {certificate.course.durationLabel ? ` • ${certificate.course.durationLabel}` : ""} • Verified Assessment Ledger
              </span>
            </div>

            {/* Archival MSME Udyam Official Seal */}
            <div className="flex justify-start sm:justify-center print:justify-center">
              <MsmeUdyamSeal udyamNumber={udyamNumber} variant="medallion" />
            </div>

            {/* Verification Code Box */}
            <div className="sm:text-right space-y-1">
              <span className="text-[10px] text-[#6D7D77] uppercase tracking-wider block font-semibold">
                Verify Certificate Authenticity
              </span>
              <code className="text-xs font-mono font-bold text-[#084036] block">
                {certificate.certificateCode}
              </code>
              <p className="text-[10px] text-[#6D7D77] pt-1 max-w-xs sm:ml-auto break-words">
                Verify authenticity in the public credential registry at{" "}
                <span className="text-[#084036] font-medium underline">{verifyUrl}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pre-filled Social & Developer Credential Sharing Toolkit */}
      <div id="share-credential" className="w-full max-w-4xl mt-6 no-print">
        <SocialShareToolkit
          heading="Publish Your Verified Certificate Across Platforms"
          subtext="Links below include dynamic Open Graph preview cards plus pre-filled achievement captions, LinkedIn Licenses & Certifications autofill, and developer portfolio snippets."
          title={shareDefaults.title}
          defaultCaption={shareDefaults.caption}
          shareUrl={shareDefaults.shareUrl}
          ogImageUrl={shareDefaults.ogImageUrl}
          badgeLabel={shareDefaults.badgeLabel}
          tags={shareDefaults.tags}
          linkedinCert={shareDefaults.linkedinCert}
        />
      </div>
    </div>
  );
}
