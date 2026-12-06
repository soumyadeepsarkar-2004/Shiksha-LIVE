"use client";

import { useState } from "react";
import { Send, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import TurnstileWidget, { isTurnstileWidgetEnabled } from "@/components/security/TurnstileWidget";

interface ContactFeedbackFormProps {
  initialName?: string;
  initialEmail?: string;
}

const CATEGORIES = [
  { value: "feedback", label: "Product Feedback & Idea" },
  { value: "support", label: "Academic / Platform Support" },
  { value: "grievance", label: "Billing & Grievance Redressal" },
  { value: "partnership", label: "College / Institutional Partnership" },
] as const;

export default function ContactFeedbackForm({
  initialName = "",
  initialEmail = "",
}: ContactFeedbackFormProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [category, setCategory] = useState<"feedback" | "support" | "grievance" | "partnership">("feedback");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTurnstileWidgetEnabled() && !turnstileToken) {
      setError("Please wait a moment or complete the security check below.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, subject, message, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data?.error?.message || "Unable to send your message. Please check your inputs.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      setReferenceId(data.data.referenceId);
      setSubject("");
      setMessage("");
      setTurnstileResetKey((k) => k + 1);
    } catch {
      setError("Network error while sending message. Please try again.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceId) {
    return (
      <div className="bg-white rounded-3xl border border-[#E6E8E0] p-7 sm:p-9 text-center space-y-4 shadow-[0_16px_44px_-16px_rgba(8,64,54,0.12)]">
        <div className="w-14 h-14 rounded-2xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#E7FCEB] text-[#084036] text-[11px] font-semibold font-mono">
            REF #{referenceId}
          </span>
          <h3 className="font-headline font-semibold text-xl text-[#084036]">
            Message &amp; Feedback Logged
          </h3>
          <p className="text-xs sm:text-sm text-[#4B5B56] max-w-md mx-auto leading-relaxed">
            Thank you for reaching out. Our academic support desk has received your message and aims to respond within 24–48 business hours.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReferenceId(null)}
          className="btn-outline-forest px-6 py-2.5 text-xs"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-[#E6E8E0] p-6 sm:p-8 space-y-5 shadow-[0_16px_44px_-16px_rgba(8,64,54,0.12)]"
    >
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8]/60 text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Direct Support &amp; User Feedback</span>
        </span>
        <h2 className="font-headline font-medium text-2xl text-[#084036]">
          Send us a message
        </h2>
        <p className="text-xs text-[#4B5B56]">
          Share platform feedback, report an issue, or contact our academic grievance desk directly.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="block text-xs font-semibold text-[#084036]">
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#084036]">
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com or contact@sikshalive.online"
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-category" className="block text-xs font-semibold text-[#084036]">
          Topic
        </label>
        <select
          id="contact-category"
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="w-full px-4 py-2.5 rounded-xl glass-input text-sm bg-white"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#084036]">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          minLength={3}
          maxLength={140}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Brief summary of your question or feedback"
          className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#084036]">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          minLength={10}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share details, feedback, cohort inquiry, or order/certificate ID if applicable..."
          className="w-full px-4 py-2.5 rounded-xl glass-input text-sm resize-y"
        />
      </div>

      <TurnstileWidget onTokenChange={setTurnstileToken} resetKey={turnstileResetKey} />

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-forest py-3 text-sm gap-2 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Sending Message...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4 text-[#8EF3B8]" />
            <span>Submit Feedback / Inquiry</span>
          </>
        )}
      </button>
    </form>
  );
}
