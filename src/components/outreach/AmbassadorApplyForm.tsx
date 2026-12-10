/**
 * @module src/components/outreach/AmbassadorApplyForm.tsx
 * @description 1st-Year College Class Representative (CR) & Campus Ambassador Application Form.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, ShieldAlert, Users } from "lucide-react";
import AltchaWidget from "@/components/security/AltchaWidget";

export default function AmbassadorApplyForm({
  initialName = "",
  initialEmail = "",
  isAuthenticated = false,
}: {
  initialName?: string;
  initialEmail?: string;
  isAuthenticated?: boolean;
}) {
  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [semesterBranch, setSemesterBranch] = useState("1st Year • B.Tech / B.Sc");
  const [notes, setNotes] = useState("");
  const [optInEmails, setOptInEmails] = useState(true);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      setError("Please wait a moment for automatic security verification to finish.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/ambassadors/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phoneWhatsapp,
          collegeName,
          semesterBranch,
          notes,
          optInEmails,
          captchaToken,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to submit application");
      }
      setSuccessMsg(json.data.message);
      setNotes("");
      setCaptchaResetKey((k) => k + 1);
    } catch (err: any) {
      setError(err.message || "Submission failed. Please retry.");
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 sm:p-7 shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] space-y-5">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-bold uppercase tracking-wider">
          <Users className="w-3 h-3" />
          <span>Campus CR / Club Lead Application</span>
        </span>
        <h2 className="text-xl font-headline font-semibold text-[#084036]">
          Apply to Lead Your Campus Cohort
        </h2>
        <p className="text-xs text-[#4B5B56]">
          Approved CRs &amp; student leads receive 100% Free Pro Cohort coupons, MSME Udyam verified certificates, and +50 XP per referred batchmate.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl text-xs text-[#084036] space-y-2">
          <div className="flex items-start gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
          <Link
            href={isAuthenticated ? "/dashboard#referral" : "/register"}
            className="inline-flex items-center gap-1 font-semibold underline text-[#084036]"
          >
            {isAuthenticated
              ? "Grab My Campus Invite Link on Dashboard →"
              : "Create Free Account & Get My Invite Link →"}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">WhatsApp Number</label>
          <input
            type="tel"
            required
            value={phoneWhatsapp}
            onChange={(e) => setPhoneWhatsapp(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">
              College / University
            </label>
            <input
              type="text"
              required
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="e.g. JU / NIT / KIIT / VTU"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#084036]">
              Year, Branch &amp; Role
            </label>
            <input
              type="text"
              required
              value={semesterBranch}
              onChange={(e) => setSemesterBranch(e.target.value)}
              placeholder="1st Year CSE • Class Rep / Club Lead"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">
            Class Group Size / Outreach Plan{" "}
            <span className="font-normal text-[#6D7D77]">(Optional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. CR for 120 1st-year CSE students; active in coding society WhatsApp group."
            className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
          />
        </div>

        <label className="flex items-start gap-2 text-[11px] text-[#4B5B56] cursor-pointer">
          <input
            type="checkbox"
            checked={optInEmails}
            onChange={(e) => setOptInEmails(e.target.checked)}
            className="mt-0.5 w-3.5 h-3.5 accent-[#084036] rounded"
          />
          <span>
            Receive Campus Ambassador onboarding kits, Pro coupon drops, and event announcements.
          </span>
        </label>

        <AltchaWidget onTokenChange={setCaptchaToken} resetKey={captchaResetKey} />

        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-forest py-3 px-5 text-xs font-semibold gap-2 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting Application...</span>
            </>
          ) : (
            <>
              <Users className="w-4 h-4" />
              <span>Submit Campus Ambassador Application</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
