/**
 * @module src/components/certificate/CertificatePrintView.tsx
 * @description High-resolution A4 Landscape printable certificate with gold seal,
 * canonical verification ID, and zero-chrome print stylesheet trigger.
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, ExternalLink } from "lucide-react";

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
    <div className="min-h-screen bg-slate-100 py-8 px-4 flex flex-col items-center justify-center">
      {/* Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-6 no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3.5 py-2 rounded-xl shadow-sm border border-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            href={verifyUrl}
            target="_blank"
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 px-3.5 py-2 rounded-xl border border-indigo-200 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Public Verification Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-xs px-5 py-2 rounded-xl shadow transition"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* A4 Landscape Printable Certificate Stage */}
      <div
        className="w-full max-w-4xl bg-white border-8 border-indigo-950 p-10 sm:p-14 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col justify-between"
        style={{ minHeight: "560px" }}
      >
        {/* Subtle Decorative Guilloche Background */}
        <div className="absolute inset-2 border-2 border-amber-500/40 rounded-xl pointer-events-none" />
        <div className="absolute inset-4 border border-indigo-950/20 rounded-lg pointer-events-none" />

        {/* Certificate Header */}
        <div className="text-center relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-2 text-xs font-black tracking-widest uppercase text-amber-600">
            <span>SikshaLive Dual-Mode EdTech Governance</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-black text-indigo-950 tracking-wide uppercase">
            Certificate of Completion
          </h1>
          <p className="text-xs text-slate-500 font-medium tracking-wide">
            This is to certify that the candidate has successfully satisfied all rigorous curriculum & examination standards
          </p>
        </div>

        {/* Recipient Full Name */}
        <div className="text-center relative z-10 my-6 space-y-1">
          <span className="text-xs text-slate-400 uppercase tracking-widest">Awarded To</span>
          <div className="text-3xl sm:text-4xl font-serif font-black text-slate-900 border-b-2 border-amber-500 inline-block px-8 pb-1">
            {certificate.user.fullName}
          </div>
        </div>

        {/* Course & Achievement Details */}
        <div className="text-center relative z-10 max-w-2xl mx-auto space-y-2">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            for successfully completing all required live sessions, problem sets, and scoring{" "}
            <strong className="text-indigo-950 font-black">{certificate.scorePct}%</strong> on the proctored comprehensive Final Examination in:
          </p>
          <div className="text-xl sm:text-2xl font-bold text-indigo-950 font-serif">
            {certificate.course.title}
          </div>
          <span className="inline-block text-[11px] font-black uppercase tracking-wider px-3 py-1 bg-amber-500 text-slate-950 rounded-md">
            Batch: {certificate.course.batchTag}
          </span>
        </div>

        {/* Footer with Seal & Signatures */}
        <div className="mt-8 pt-6 border-t border-slate-200 relative z-10 grid grid-cols-3 items-end">
          {/* Issue Date & Code */}
          <div className="text-left space-y-1 text-xs">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Issued On</span>
            <span className="font-bold text-slate-800">{formattedDate}</span>
            <span className="font-mono text-[11px] text-indigo-900 font-bold block pt-1">
              ID: {certificate.certificateCode}
            </span>
          </div>

          {/* Center Official Gold Seal */}
          <div className="flex justify-center">
            <Image
              src="/images/certificate-seal.svg"
              alt="SikshaLive Official Seal"
              width={110}
              height={110}
              className="drop-shadow-md"
              priority
            />
          </div>

          {/* Academic Governance Signature */}
          <div className="text-right space-y-1 text-xs">
            <div className="font-serif italic font-bold text-indigo-950 text-base">
              Academic Council
            </div>
            <div className="w-32 border-b border-slate-400 ml-auto" />
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Director of Curriculum & Delivery
            </span>
          </div>
        </div>

        {/* Bottom Small Verification URL */}
        <div className="text-center text-[9px] text-slate-400 font-mono pt-4 mt-2">
          Verify authenticity online at: https://app.sikshalive.in{verifyUrl}
        </div>
      </div>
    </div>
  );
}
