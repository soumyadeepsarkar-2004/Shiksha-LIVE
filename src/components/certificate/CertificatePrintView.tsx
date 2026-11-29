/**
 * @module src/components/certificate/CertificatePrintView.tsx
 * @description Coursera-style verified Course Certificate of Completion with
 * university partner branding, authorized signatories, verification URL, and LinkedIn share button.
 */
"use client";

import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, ExternalLink, Award, Share2 } from "lucide-react";

interface CertificateViewProps {
  certificate: {
    id: string;
    certificateCode: string;
    scorePct: number;
    issuedAt: string;
    user: {
      fullName: string;
      email: string;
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
    <div className="min-h-screen bg-[#F5F7FA] py-8 px-4 flex flex-col items-center justify-center">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-md shadow-sm border border-[#E1E6EB] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to In Progress</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            href={verifyUrl}
            target="_blank"
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#0056D2] hover:underline bg-white px-3.5 py-2 rounded-md border border-[#E1E6EB] shadow-sm transition"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Public Verification Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => {
              const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                `https://app.sikshalive.in${verifyUrl}`
              )}`;
              window.open(url, "_blank");
            }}
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#0056D2] bg-[#EBF3FF] hover:bg-blue-100 px-3.5 py-2 rounded-md transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share on LinkedIn</span>
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center space-x-1.5 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-4 py-2 rounded-md shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>Download PDF / Print</span>
          </button>
        </div>
      </div>

      {/* Coursera-Format Official Course Certificate */}
      <div
        className="w-full max-w-4xl bg-white border border-[#E1E6EB] rounded-lg shadow-xl p-10 sm:p-14 relative flex flex-col justify-between"
        style={{ minHeight: "580px" }}
      >
        {/* Top Header Row */}
        <div className="flex items-start justify-between pb-8 border-b border-[#E1E6EB]">
          <div>
            <span className="font-headline font-black text-2xl tracking-tight text-[#0056D2] block">
              Siksha<span className="text-[#002766]">Live</span>
            </span>
            <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mt-0.5">
              Academic Faculty of Sciences
            </span>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Issue Date</span>
            <span className="text-xs font-bold text-slate-900">{formattedDate}</span>
          </div>
        </div>

        {/* Certificate Centerpiece */}
        <div className="space-y-4 my-8">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#0056D2] uppercase tracking-widest block">
              COURSE CERTIFICATE
            </span>
            <h2 className="text-xs text-slate-500 font-medium">This is to certify that</h2>
          </div>

          {/* Recipient Full Name */}
          <div className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            {certificate.user.fullName}
          </div>

          <div className="space-y-2 max-w-2xl text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">
            <p>
              has successfully completed all required lectures, assignments, and achieved a score of{" "}
              <strong className="text-[#0056D2] font-bold">{certificate.scorePct}%</strong> on the comprehensive final examination in:
            </p>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 pt-1">
              {certificate.course.title}
            </div>
            <p className="text-xs text-slate-500 italic">
              an online non-credit program authorized by SikshaLive Academic Faculty and offered through SikshaLive.
            </p>
          </div>
        </div>

        {/* Signatures & Verification Footer */}
        <div className="pt-8 border-t border-[#E1E6EB] grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
          {/* Instructor Signatory */}
          <div className="space-y-1">
            <div className="font-serif italic font-bold text-slate-900 text-sm">
              Er. Alok Sir
            </div>
            <div className="w-48 border-b border-slate-300" />
            <span className="text-[11px] font-bold text-slate-800 block">
              Head of Academic Faculty
            </span>
            <span className="text-[10px] text-slate-500 block">
              Ex-IIT Delhi • Faculty of Physical Sciences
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
            <p className="text-[10px] text-slate-400 pt-1 max-w-xs sm:ml-auto">
              SikshaLive has confirmed the identity of this individual and their participation in the course at:{" "}
              <span className="text-[#0056D2] underline">app.sikshalive.in{verifyUrl}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
