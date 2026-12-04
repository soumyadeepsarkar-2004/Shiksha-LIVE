/**
 * @module src/app/terms/page.tsx
 * @description SikshaLive Terms of Use clarifying Skill Completion Certificate framing, academic integrity, and service rules.
 */
import Link from "next/link";
import PublicInfoLayout from "@/components/layout/PublicInfoLayout";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";

export default function TermsOfUsePage() {
  return (
    <PublicInfoLayout subtitle="Terms of Use">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2 border-b border-[#E6E8E0] pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
            Platform Governance
          </span>
          <h1 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036]">
            Terms of Use
          </h1>
          <p className="text-xs text-[#6D7D77]">Last updated: December 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4B5B56] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              1. Nature of Credentials
            </h2>
            <p>
              SikshaLive provides structured online courses, synchronous live masterclasses, Daily Practice Problems (DPPs), and industry-oriented skill assessments. Credentials issued upon passing a cohort evaluation are <strong>Professional Skill Completion Certificates</strong> and do not constitute formal academic degrees or diplomas governed by UGC or AICTE.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              2. Learner Accounts &amp; Academic Integrity
            </h2>
            <p>
              Course enrollments are granted per individual account. Learners must complete final assessments honestly without unauthorized automation or answer sharing. SikshaLive reserves the right to revoke certificates generated through policy violations or verified payment chargebacks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              3. Intellectual Property
            </h2>
            <p>
              Course videos, curated notes, DPP handouts, and assessment banks remain the property of SikshaLive and its instructors. Enrolled students receive a personal, non-transferable license for private study.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              4. Grievances &amp; Contact
            </h2>
            <p>
              Questions regarding these terms or billing disputes may be escalated at any time through our{" "}
              <Link href="/contact" className="text-[#084036] underline font-medium">Support &amp; Grievance Form</Link>{" "}
              or directly at{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#084036] underline font-medium">
                {SUPPORT_EMAIL}
              </a>{" "}
              (Official Notices:{" "}
              <a href={`mailto:${OFFICIAL_EMAIL}`} className="text-[#084036] underline font-medium">
                {OFFICIAL_EMAIL}
              </a>
              ).
            </p>
            <p className="text-xs text-[#6D7D77]">
              Registered Entity Status: SikshaLive — MSME Registered Enterprise (Udyam, India)
              {process.env.NEXT_PUBLIC_UDYAM_REG_NO ? ` • Udyam Reg: ${process.env.NEXT_PUBLIC_UDYAM_REG_NO}` : ""}.
            </p>
          </section>
        </div>
      </article>
    </PublicInfoLayout>
  );
}
