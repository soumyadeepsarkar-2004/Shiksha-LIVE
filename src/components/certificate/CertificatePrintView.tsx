/**
 * @module src/components/certificate/CertificatePrintView.tsx
 * @description High-resolution A4 Landscape printable certificate with ornate gold borders,
 * academic crest, QR code verification block, and authorized signatories matching Stitch Screen 4.
 */
"use client";

import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, ExternalLink, Award, Sparkles } from "lucide-react";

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
    <div className="min-h-screen bg-[#F0F2F5] py-8 px-4 flex flex-col items-center justify-center">
      {/* Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-6 no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            href={verifyUrl}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B41E1] hover:text-indigo-900 bg-white px-4 py-2 rounded-xl border border-indigo-200 shadow-sm transition"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Public Verification Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-[#070235] hover:bg-[#1E1B4B] text-white font-headline font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* A4 Landscape Printable Certificate matching Stitch Screen 4 */}
      <div
        className="w-full max-w-4xl bg-[#FFFDF9] text-[#070235] border-[12px] border-[#070235] rounded-3xl shadow-2xl relative overflow-hidden flex flex-col justify-between p-10 sm:p-14"
        style={{ minHeight: "600px" }}
      >
        {/* Ornate Gold Inset Border Ring */}
        <div className="absolute inset-3 border-2 border-[#D97706]/70 rounded-2xl pointer-events-none" />
        <div className="absolute inset-5 border border-[#1E1B4B]/20 rounded-xl pointer-events-none" />

        {/* Corner Flourishes */}
        <div className="absolute top-6 left-6 text-[#D97706] text-xl font-serif">❖</div>
        <div className="absolute top-6 right-6 text-[#D97706] text-xl font-serif">❖</div>
        <div className="absolute bottom-6 left-6 text-[#D97706] text-xl font-serif">❖</div>
        <div className="absolute bottom-6 right-6 text-[#D97706] text-xl font-serif">❖</div>

        {/* Header Crest & Institution */}
        <div className="text-center relative z-10 space-y-2">
          <div className="inline-flex items-center justify-center gap-2">
            <span className="w-9 h-9 rounded-full bg-[#070235] text-amber-400 flex items-center justify-center shadow-md">
              <Award className="w-5 h-5" />
            </span>
            <span className="font-headline font-extrabold text-sm tracking-widest uppercase text-[#070235]">
              SIKSHALIVE ACADEMY OF SCIENCES
            </span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#070235] tracking-wide uppercase pt-1">
            Certificate of Merit &amp; Distinction
          </h1>

          <p className="text-xs text-slate-500 font-serif tracking-wider uppercase">
            Official Academic Record of Structured Syllabus Progression &amp; Evaluation
          </p>
        </div>

        {/* Recipient Full Name */}
        <div className="text-center relative z-10 my-6 space-y-1">
          <span className="text-[11px] text-slate-500 uppercase tracking-widest font-medium">
            This is to certify that
          </span>
          <div className="text-3xl sm:text-4xl font-serif font-bold text-[#070235] border-b-2 border-[#D97706] inline-block px-10 pb-1.5 pt-1">
            {certificate.user.fullName}
          </div>
        </div>

        {/* Course & Achievement Details */}
        <div className="text-center relative z-10 max-w-2xl mx-auto space-y-2">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-serif">
            has successfully completed all required live cohort sessions, problem assignments, and achieved distinction on the proctored comprehensive Final Examination with a score of:
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-100/80 border border-amber-300 text-amber-900 font-headline font-extrabold text-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Score: {certificate.scorePct}% • Distinction Grade</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-[#070235] font-serif pt-1">
            {certificate.course.title}
          </div>
          <span className="inline-block text-[11px] font-headline font-bold uppercase tracking-wider px-3 py-0.5 bg-[#070235] text-amber-300 rounded-full">
            Cohort: {certificate.course.batchTag}
          </span>
        </div>

        {/* Footer with Signatories & QR Record Block */}
        <div className="mt-8 pt-6 border-t border-slate-200 relative z-10 grid grid-cols-3 items-end">
          {/* Issue Date & Verification ID */}
          <div className="text-left space-y-1 text-xs">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Issued On
            </span>
            <span className="font-serif font-bold text-slate-900">{formattedDate}</span>
            <div className="pt-1">
              <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-semibold">
                Credential ID
              </span>
              <code className="font-mono text-xs font-bold text-[#4B41E1]">
                {certificate.certificateCode}
              </code>
            </div>
          </div>

          {/* Center Official Gold Seal / Stamp */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full border-4 border-double border-[#D97706] bg-amber-50 flex flex-col items-center justify-center text-[#D97706] shadow-sm">
              <Award className="w-7 h-7" />
              <span className="text-[8px] font-bold font-serif uppercase tracking-widest mt-0.5">
                VERIFIED
              </span>
            </div>
          </div>

          {/* Academic Governance Signature */}
          <div className="text-right space-y-1 text-xs">
            <div className="font-serif italic font-bold text-[#070235] text-sm">
              Er. Alok Sir &amp; Academic Board
            </div>
            <div className="w-36 border-b border-slate-400 ml-auto" />
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-medium">
              Academic Council &amp; Faculty
            </span>
          </div>
        </div>

        {/* Bottom Verification URL */}
        <div className="text-center text-[9px] text-slate-400 font-mono pt-4 mt-2">
          Verify authenticity online at: https://app.sikshalive.in{verifyUrl}
        </div>
      </div>
    </div>
  );
}
