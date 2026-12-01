/**
 * @module src/components/certificate/CertificatePrintView.tsx
 * @description SikshaLive verified Course Certificate of Completion with frosted glass viewer stage
 * and crisp archival print formatting.
 */
"use client";

import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, ExternalLink, Share2 } from "lucide-react";
import SikshaLogo from "@/components/brand/SikshaLogo";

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
      slug: string;
    };
  };
}

export default function CertificatePrintView({ certificate }: CertificateViewProps) {
  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const verifyUrl = `/verify/${certificate.certificateCode}`;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 flex flex-col items-center justify-center print:bg-white print:p-0">
      {/* Top Frosted Glass Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl glass-panel rounded-2xl p-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 no-print">
        <Link
          href="/dashboard"
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 text-xs font-bold text-slate-200 hover:text-white glass-subtle hover:bg-white/10 px-4 py-2 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full sm:w-auto">
          <Link
            href={verifyUrl}
            target="_blank"
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 glass-subtle hover:bg-emerald-500/15 px-3.5 py-2 rounded-xl transition"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Public Verification</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => {
              const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                `https://app.sikshalive.in${verifyUrl}`
              )}`;
              window.open(url, "_blank");
            }}
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-sky-300 glass-subtle hover:bg-sky-500/15 px-3.5 py-2 rounded-xl transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share on LinkedIn</span>
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-blue-500/20 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Download PDF / Print</span>
          </button>
        </div>
      </div>

      {/* SikshaLive Official Course Certificate (Archival Parchment framed in Luminous Halo, Print-Ready) */}
      <div className="w-full max-w-4xl p-2 sm:p-3 rounded-3xl glass-panel print:p-0 print:bg-transparent print:border-0 print:shadow-none">
        <div
          className="w-full bg-white text-slate-900 border border-slate-200 rounded-2xl p-6 sm:p-12 md:p-14 relative flex flex-col justify-between print:rounded-none print:border-slate-300 print:shadow-none"
          style={{ minHeight: "520px" }}
        >
          {/* Top Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 sm:pb-8 border-b border-slate-200">
            <SikshaLogo size="lg" subtitle="Academic Faculty & Examinations" asLink={false} />

            <div className="sm:text-right">
              <span className="text-xs text-slate-400 block font-medium">Issue Date</span>
              <span className="text-xs font-bold text-slate-900">{formattedDate}</span>
            </div>
          </div>

          {/* Certificate Centerpiece */}
          <div className="space-y-4 my-6 sm:my-8">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#0056D2] uppercase tracking-widest block">
                COURSE CERTIFICATE
              </span>
              <h2 className="text-xs text-slate-500 font-medium">This is to certify that</h2>
            </div>

            {/* Recipient Full Name */}
            <div className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight break-words">
              {certificate.user.fullName}
            </div>

            <div className="space-y-2 max-w-2xl text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">
              <p>
                has successfully completed all required lectures, assignments, and achieved a score of{" "}
                <strong className="text-[#0056D2] font-bold">{certificate.scorePct}%</strong> on the comprehensive final examination in:
              </p>
              <div className="text-lg sm:text-2xl font-bold text-slate-900 pt-1">
                {certificate.course.title}
              </div>
              <p className="text-xs text-slate-500 italic">
                an accredited cohort program authorized by the SikshaLive Academic Council.
              </p>
            </div>
          </div>

          {/* Signatures & Verification Footer */}
          <div className="pt-6 sm:pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
            {/* Academic Signatory */}
            <div className="space-y-1">
              <div className="font-serif italic font-bold text-slate-900 text-sm">
                SikshaLive Academic Council
              </div>
              <div className="w-48 border-b border-slate-300" />
              <span className="text-[11px] font-bold text-slate-800 block">
                Office of Academic Assessment
              </span>
              <span className="text-[10px] text-slate-500 block">
                Cohort Batch: {certificate.course.batchTag}
              </span>
            </div>

            {/* Verification Code Box */}
            <div className="sm:text-right space-y-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                Verify Certificate Authenticity
              </span>
              <code className="text-xs font-mono font-bold text-[#0056D2] block">
                {certificate.certificateCode}
              </code>
              <p className="text-[10px] text-slate-400 pt-1 max-w-xs sm:ml-auto break-words">
                Verify authenticity in the public credential registry at{" "}
                <span className="text-[#0056D2] underline">{verifyUrl}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
