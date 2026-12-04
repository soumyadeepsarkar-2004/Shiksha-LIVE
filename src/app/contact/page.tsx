/**
 * @module src/app/contact/page.tsx
 * @description Public Support, Contact Information, Grievance Desk, and User Feedback Portal.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import PublicInfoLayout from "@/components/layout/PublicInfoLayout";
import ContactFeedbackForm from "@/components/contact/ContactFeedbackForm";
import { Mail, Clock, MessageSquare, ShieldCheck, Github, HelpCircle } from "lucide-react";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";

export default async function ContactSupportPage() {
  const session = await getCurrentSession();
  const supportEmail = SUPPORT_EMAIL;
  const officialEmail = OFFICIAL_EMAIL;
  const udyamNumber = process.env.NEXT_PUBLIC_UDYAM_REG_NO;

  return (
    <PublicInfoLayout subtitle="Support & Feedback">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Support Channels & Governance Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Connect With SikshaLive</span>
              </span>
              <h1 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036] tracking-[-0.025em]">
                We&apos;re here to help learners &amp; partners
              </h1>
              <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
                Whether you have product feedback, cohort enrollment questions, certificate inquiries, or billing support requests, drop us a message or reach our support email directly.
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-headline font-semibold text-sm text-[#084036]">
                    Official Support &amp; Grievance Desk
                  </h2>
                  <p className="text-xs text-[#4B5B56]">
                    Support &amp; Queries:{" "}
                    <a
                      href={`mailto:${supportEmail}`}
                      className="font-semibold text-[#084036] underline decoration-[#8EF3B8] underline-offset-2"
                    >
                      {supportEmail}
                    </a>
                  </p>
                  <p className="text-xs text-[#4B5B56]">
                    Official &amp; Academic Desk:{" "}
                    <a
                      href={`mailto:${officialEmail}`}
                      className="font-semibold text-[#084036] underline decoration-[#8EF3B8] underline-offset-2"
                    >
                      {officialEmail}
                    </a>
                  </p>
                  <p className="text-[11px] text-[#6D7D77] flex items-center gap-1.5 pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#147A65]" />
                    <span>Typical response SLA: 24–48 business hours (Mon–Sat)</span>
                  </p>
                </div>
              </div>

              <div className="bg-[#F3F2E7] rounded-2xl border border-[#E6E8E0] p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-headline font-semibold text-sm text-[#084036]">
                    Quick Answers &amp; Enrolled Doubt Cell
                  </h2>
                  <p className="text-xs text-[#4B5B56] leading-relaxed">
                    Browse common platform answers in our{" "}
                    <Link href="/#faq" className="font-semibold text-[#084036] underline">
                      Help &amp; FAQs
                    </Link>
                    , or use the in-lesson Doubt Engine inside your cohort player if you are already enrolled.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6E8E0] p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F3F2E7] text-[#084036] flex items-center justify-center shrink-0">
                  <Github className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-headline font-semibold text-sm text-[#084036]">
                    Open Source Developers
                  </h2>
                  <p className="text-xs text-[#4B5B56] leading-relaxed">
                    For code contributions or technical pull requests, visit our{" "}
                    <a
                      href="https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE.git"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#084036] underline"
                    >
                      GitHub Repository
                    </a>
                    . Non-developer learners can always use the feedback form here.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#084036] text-white p-5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#8EF3B8] shrink-0 mt-0.5" />
              <div className="text-xs text-[#C9E5DC] space-y-1">
                <span className="font-semibold text-white block">Compliance &amp; Transparency</span>
                <span>
                  Registered MSME (Udyam) EdTech enterprise for structured skill education in India. Review our{" "}
                  <Link href="/privacy" className="text-[#8EF3B8] underline">Privacy</Link>,{" "}
                  <Link href="/terms" className="text-[#8EF3B8] underline">Terms</Link>, and{" "}
                  <Link href="/refund-policy" className="text-[#8EF3B8] underline">Refund Policy</Link>.
                </span>
                {udyamNumber ? (
                  <span className="block text-[11px] font-mono text-[#8EF3B8] pt-1">
                    MSME Udyam Reg: {udyamNumber}
                  </span>
                ) : (
                  <span className="block text-[11px] font-mono text-[#8EF3B8] pt-1">
                    MSME (Udyam) Registered • Government of India
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Live Feedback & Inquiry Form */}
          <div className="lg:col-span-7">
            <ContactFeedbackForm
              initialName={session?.fullName || ""}
              initialEmail={session?.email || ""}
            />
          </div>
        </div>
      </section>
    </PublicInfoLayout>
  );
}
