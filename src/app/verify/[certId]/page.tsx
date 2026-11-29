/**
 * @module src/app/verify/[certId]/page.tsx
 * @description Public credential authenticity lookup page for employers and universities.
 */
import Link from "next/link";
import { verifyCertificate } from "@/services/certificate.service";
import { ShieldCheck, ShieldAlert, Award, ArrowRight, CheckCircle2 } from "lucide-react";

export default async function VerifyCertificatePage({
  params,
}: {
  params: { certId: string };
}) {
  const verifiedData = await verifyCertificate(params.certId);

  return (
    <div className="min-h-screen bg-[#070235] text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto w-full space-y-6">
        {/* Top Brand Link */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 text-2xl font-headline font-black text-white">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white flex items-center justify-center font-bold text-base shadow-sm">
              SL
            </span>
            <span>
              Siksha<span className="text-[#4B41E1]">Live</span>
            </span>
          </Link>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
            Cryptographic Credential Verification Registry
          </p>
        </div>

        {verifiedData ? (
          <div className="bg-[#0B1528] border-2 border-emerald-500/50 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3.5 pb-6 border-b border-slate-700/80">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>AUTHENTIC &amp; DIGITALLY SIGNED</span>
                </span>
                <h3 className="font-headline font-bold text-lg text-white mt-1">
                  Official SikshaLive Credential
                </h3>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-[#070D1A] p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                  Recipient
                </span>
                <span className="text-lg font-headline font-bold text-white block">
                  {verifiedData.recipientName}
                </span>
              </div>

              <div className="bg-[#070D1A] p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                  Completed Program
                </span>
                <span className="text-base font-headline font-bold text-white block">
                  {verifiedData.courseTitle}
                </span>
                <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 mt-1">
                  Cohort: {verifiedData.batchTag}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#070D1A] p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                    Exam Score
                  </span>
                  <span className="text-xl font-headline font-extrabold text-amber-400">
                    {verifiedData.scorePct}%
                  </span>
                </div>

                <div className="bg-[#070D1A] p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                    Issued Date
                  </span>
                  <span className="text-xs font-bold text-slate-200">
                    {new Date(verifiedData.issuedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="pt-2 text-center text-slate-400 font-mono text-xs">
                Validation Hash: <strong>{verifiedData.certificateCode}</strong>
              </div>
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
              >
                <span>Explore SikshaLive Course Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-[#0B1528] border-2 border-red-500/50 rounded-3xl p-8 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h3 className="font-headline font-bold text-xl text-white">Unverified or Invalid Credential</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              No authentic credential found with certificate code &quot;{params.certId}&quot;. Please verify the URL or ID code.
            </p>
            <div className="pt-2">
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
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
