/**
 * @module src/app/verify/page.tsx
 * @description Dedicated public Certificate Verification Lookup Registry for employers, universities, and institutions.
 */
import Link from "next/link";
import PublicInfoLayout from "@/components/layout/PublicInfoLayout";
import VerifyLookupForm from "@/components/certificate/VerifyLookupForm";
import { ShieldCheck, Lock, Award, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Verify Certificate | SikshaLive Public Registry",
  description:
    "Independently verify SikshaLive Professional Skill Completion Certificates by serial code.",
};

export default function VerifyRegistryPage() {
  const udyamNumber = process.env.NEXT_PUBLIC_UDYAM_REG_NO;

  return (
    <PublicInfoLayout subtitle="Credential Verification">
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="bg-[#F3F2E7] rounded-3xl border border-[#E6E8E0] p-7 sm:p-10 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Public Verification Registry</span>
            </span>
            <h1 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036] tracking-[-0.025em]">
              Verify a SikshaLive Certificate
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5B56] max-w-2xl leading-relaxed">
              Employers, academic institutions, and recruiters can independently verify the authenticity of any SikshaLive Professional Skill Completion Certificate using its unique serial code.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 sm:p-6 shadow-sm">
            <VerifyLookupForm />
          </div>

          {udyamNumber ? (
            <p className="text-[11px] text-[#4B5B56] font-medium">
              Issuer MSME Registration (Udyam):{" "}
              <span className="font-mono text-[#084036] font-semibold whitespace-nowrap">
                {udyamNumber}
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-[#4B5B56] font-medium">
              Issuer Status: <span className="font-semibold text-[#084036]">MSME (Udyam) Registered EdTech Enterprise</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#E7FCEB] text-[#084036] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="font-headline font-semibold text-sm text-[#084036]">
              Instant Ledger Confirmation
            </h2>
            <p className="text-xs text-[#4B5B56] leading-relaxed">
              Every certificate is minted atomically upon passing the course assessment and stamped with a unique{" "}
              <code className="font-mono font-semibold text-[#084036] bg-[#F3F2E7] px-1.5 py-0.5 rounded whitespace-nowrap">
                SL-YYYY-XXXX-XXXX
              </code>{" "}
              identifier.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#E7FCEB] text-[#084036] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="font-headline font-semibold text-sm text-[#084036]">
              Privacy-Protected Lookup
            </h2>
            <p className="text-xs text-[#4B5B56] leading-relaxed">
              Public verification pages confirm recipient name, program title, batch cohort, and score percentage without exposing personal email PII.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="font-headline font-semibold text-sm text-[#084036]">
              Need Verification Help?
            </h2>
            <p className="text-xs text-[#4B5B56] leading-relaxed">
              If a credential needs manual institutional confirmation, reach out directly through our{" "}
              <Link href="/contact" className="inline-block py-1 font-semibold text-[#084036] underline">
                Contact &amp; Verification Desk
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicInfoLayout>
  );
}
