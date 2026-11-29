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
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto w-full">
        {/* Top Brand Link */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 text-2xl font-black text-white">
            <span className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">SL</span>
            <span>Siksha<span className="text-amber-400">Live</span></span>
          </Link>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">
            Cryptographic Credential Verification Service
          </p>
        </div>

        {verifiedData ? (
          <div className="bg-slate-800/90 border-2 border-emerald-500/50 rounded-2xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center space-x-3 pb-6 border-b border-slate-700">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>AUTHENTIC & VERIFIED</span>
                </span>
                <h3 className="font-bold text-base text-white mt-1">
                  Official SikshaLive Credential
                </h3>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Student / Recipient</span>
                <span className="text-lg font-bold text-white block">{verifiedData.recipientName}</span>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/80 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Completed Course</span>
                <span className="text-base font-bold text-white block">{verifiedData.courseTitle}</span>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 mt-1">
                  Batch: {verifiedData.batchTag}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700/80 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Final Score</span>
                  <span className="text-base font-black text-amber-400">{verifiedData.scorePct}%</span>
                </div>

                <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700/80 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Issued On</span>
                  <span className="text-xs font-bold text-slate-200">
                    {new Date(verifiedData.issuedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="pt-2 text-center text-slate-400 font-mono text-[11px]">
                ID: {verifiedData.certificateCode}
              </div>
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center space-x-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
              >
                <span>Explore SikshaLive Curriculum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/90 border-2 border-red-500/50 rounded-2xl p-8 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-xl text-white">Unverified or Invalid Credential</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              No authentic credential found with certificate code &quot;{params.certId}&quot;. Please verify the URL or ID code.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition"
              >
                <span>Return to Home</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
