/**
 * @module src/app/refund-policy/page.tsx
 * @description SikshaLive Refund & Cancellation Policy for cohort enrollments and Razorpay settlements.
 */
import Link from "next/link";
import PublicInfoLayout from "@/components/layout/PublicInfoLayout";
import { SUPPORT_EMAIL } from "@/lib/site-config";

export default function RefundPolicyPage() {
  return (
    <PublicInfoLayout subtitle="Refund Policy">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2 border-b border-[#E6E8E0] pb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
            Billing &amp; Settlements
          </span>
          <h1 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036]">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-xs text-[#6D7D77]">Last updated: December 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4B5B56] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              1. Cohort Cancellation Window
            </h2>
            <p>
              Learners enrolled in a paid cohort or live masterclass may request a full refund within <strong>7 calendar days of purchase</strong>, provided fewer than 20% of course lessons have been marked complete and no final assessment certificate has been generated.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              2. Duplicate or Failed Razorpay Charges
            </h2>
            <p>
              If an amount is debited from your bank account or UPI ID due to a network timeout without cohort activation, or if a duplicate payment occurs, report your Razorpay Payment/Order ID through our{" "}
              <Link href="/contact" className="text-[#084036] underline font-medium">Contact &amp; Billing Desk</Link>{" "}
              or email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#084036] underline font-medium">
                {SUPPORT_EMAIL}
              </a>
              . Verified duplicate debits are refunded in full.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-headline font-semibold text-lg text-[#084036]">
              3. Refund Processing Timeline
            </h2>
            <p>
              Approved refunds are initiated within 3 business days back to the original payment method via Razorpay and typically reflect within <strong>5–7 business days</strong> depending on your bank or card issuer.
            </p>
            <p className="text-xs text-[#6D7D77]">
              Billing Entity: SikshaLive — MSME Registered Enterprise (Udyam, Government of India)
              {process.env.NEXT_PUBLIC_UDYAM_REG_NO ? ` • Udyam Reg: ${process.env.NEXT_PUBLIC_UDYAM_REG_NO}` : ""}.
            </p>
          </section>
        </div>
      </article>
    </PublicInfoLayout>
  );
}
