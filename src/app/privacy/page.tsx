/**
 * @module src/app/privacy/page.tsx
 * @description SikshaLive Privacy Policy covering account security, Razorpay processing, and public verification privacy.
 */
import Link from "next/link";
import PublicInfoLayout from "@/components/layout/PublicInfoLayout";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";

export default function PrivacyPolicyPage() {
  return (
    <PublicInfoLayout subtitle="Privacy Policy">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2 border-b border-[#E6E8E0] pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
            Legal &amp; Data Protection
          </span>
          <h1 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#6D7D77]">Last updated: December 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4B5B56] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              1. Information We Collect
            </h2>
            <p>
              When you register for a SikshaLive learner account, enroll in a cohort, or submit an inquiry via our{" "}
              <Link href="/contact" className="text-[#084036] underline font-medium">Contact &amp; Feedback</Link> page, we collect only essential information: your full name, email address, securely hashed password credentials (`bcryptjs`), cohort progress milestones, quiz submissions, and in-course discussion or doubt posts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              2. Payment Processing Security
            </h2>
            <p>
              Paid cohort transactions are processed securely through Razorpay. SikshaLive does not store full credit/debit card numbers, CVV codes, or net-banking passwords on its servers—only payment order references and cryptographic signature verification records needed to unlock your course enrollment.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              3. Public Certificate Verification &amp; Scholar Profiles
            </h2>
            <p>
              Our public verification pages (`/verify/[certId]`) and public Scholar Profiles (`/scholar/[userId]`) are designed with strict privacy boundaries: personal email addresses and private account details are omitted from public payloads so employers and universities see only your name, course title, cohort tag, score percentage, and badge milestones.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              4. Session Cookies &amp; Client-Side Studio
            </h2>
            <p>
              Authentication uses signed `HttpOnly` JWT session cookies. Custom photos uploaded inside the{" "}
              <Link href="/id-card" className="text-[#084036] underline font-medium">Scholar ID Card Studio</Link> are processed locally inside your browser and are not uploaded to server storage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              5. Data Requests &amp; Support
            </h2>
            <p>
              To request account updates, corrections, or deletion of personal data, submit a request via our{" "}
              <Link href="/contact" className="text-[#084036] underline font-medium">Contact Desk</Link>{" "}
              or email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#084036] underline font-medium">
                {SUPPORT_EMAIL}
              </a>{" "}
              (Official Governance:{" "}
              <a href={`mailto:${OFFICIAL_EMAIL}`} className="text-[#084036] underline font-medium">
                {OFFICIAL_EMAIL}
              </a>
              ).
            </p>
            <p className="text-xs text-[#6D7D77]">
              Entity Compliance: SikshaLive — Registered MSME (Udyam, Government of India)
              {process.env.NEXT_PUBLIC_UDYAM_REG_NO ? ` • Udyam Reg: ${process.env.NEXT_PUBLIC_UDYAM_REG_NO}` : ""}.
            </p>
          </section>
        </div>
      </article>
    </PublicInfoLayout>
  );
}
