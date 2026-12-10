/**
 * @module src/components/outreach/MasterclassRsvpForm.tsx
 * @description Interactive RSVP form for Sunday Free Live Masterclasses & Pre-Exam Survival Doubt Marathons.
 */
"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Loader2, ShieldAlert, Sparkles } from "lucide-react";
import AltchaWidget from "@/components/security/AltchaWidget";

export interface EventOption {
  id: string;
  title: string;
  eventType: string;
  scheduledLabel: string;
}

interface MasterclassRsvpFormProps {
  events: EventOption[];
  initialEmail?: string;
  initialName?: string;
}

export default function MasterclassRsvpForm({
  events,
  initialEmail = "",
  initialName = "",
}: MasterclassRsvpFormProps) {
  const [selectedEventId, setSelectedEventId] = useState(
    events[0]?.id || "STANDING_SUNDAY"
  );
  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [semesterBranch, setSemesterBranch] = useState("1st Year • College Student");
  const [optInEmails, setOptInEmails] = useState(true);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      setError("Please wait a moment for the automatic security verification to finish.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEventId,
          fullName,
          email,
          phoneWhatsapp,
          collegeName,
          semesterBranch,
          optInEmails,
          captchaToken,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to confirm RSVP");
      }
      setSuccessMsg(json.data.message);
      setPhoneWhatsapp("");
      setCaptchaResetKey((k) => k + 1);
    } catch (err: any) {
      setError(err.message || "Could not complete registration.");
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 sm:p-7 shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] space-y-5">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-bold uppercase tracking-wider">
          <Sparkles className="w-3 h-3" />
          <span>100% Free Live Seat</span>
        </span>
        <h2 className="text-xl font-headline font-semibold text-[#084036]">
          Reserve Your Live Session Pass
        </h2>
        <p className="text-xs text-[#4B5B56]">
          Join live Q&amp;A, solve exam-level PYQs, and unlock the end-of-session Pro batch scholarship coupon.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl text-xs text-[#084036] flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
          <span className="font-medium leading-relaxed">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-[#084036]">
            Select Session / Track
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 glass-input rounded-2xl text-xs text-[#084036]"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.scheduledLabel})
              </option>
            ))}
            <option value="STANDING_SUNDAY">
              Sunday Free Live Masterclass — Weekly 1st-Year Orientation
            </option>
            <option value="EXAM_SURVIVAL_WAITLIST">
              Pre-Exam Survival Doubt Marathon &amp; PYQ Sprint Alert
            </option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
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
              placeholder="student@college.edu"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">
              College / University <span className="font-normal text-[#6D7D77]">(Optional)</span>
            </label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="e.g. MAKAUT / NIT / State Univ"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#084036]">
              Year &amp; Branch
            </label>
            <input
              type="text"
              value={semesterBranch}
              onChange={(e) => setSemesterBranch(e.target.value)}
              placeholder="1st Year • CSE / B.Sc"
              className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">
            WhatsApp Number <span className="font-normal text-[#6D7D77]">(Optional — for join link reminder)</span>
          </label>
          <input
            type="tel"
            value={phoneWhatsapp}
            onChange={(e) => setPhoneWhatsapp(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full px-3.5 py-2.5 glass-input rounded-2xl text-base sm:text-xs"
          />
        </div>

        <label className="flex items-start gap-2 text-[11px] text-[#4B5B56] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={optInEmails}
            onChange={(e) => setOptInEmails(e.target.checked)}
            className="mt-0.5 w-3.5 h-3.5 accent-[#084036] rounded"
          />
          <span>
            Send me free Sunday Masterclass reminders, Exam Survival PYQ packs, and scholarship coupon updates.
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
              <span>Reserving Seat...</span>
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4" />
              <span>Reserve Free Seat</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
