/**
 * @module src/components/onboarding/FirstTimeTourModal.tsx
 * @description Single-run in-page workspace overview shown strictly once to newly authenticated
 * user accounts (never to unauthenticated visitors and never navigating away mid-tour).
 */
"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  BookOpen,
  MessageSquareText,
  Bell,
  Award,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from "lucide-react";

const USER_TOUR_PREFIX = "siksha_onboarding_tour_v2_";

const TOUR_STEPS = [
  {
    badge: "Step 1 of 4 • Cohorts & Search",
    title: "Structured Live & Recorded Cohorts",
    description:
      "Use the top Explore menu or Search bar anytime to browse open and paid cohorts, preview modular syllabi, check program durations, and enroll in one click.",
    highlights: ["Modular Weekly Roadmaps", "Duration & Batch Badges", "Promo & 100% Waiver Support"],
    icon: BookOpen,
  },
  {
    badge: "Step 2 of 4 • Interactive Classroom",
    title: "Video Player, Copilot & Query Chat",
    description:
      "Inside any enrolled classroom, switch smoothly between video/Teams live sessions, interactive AI Study Copilot assistance, Daily Practice Problems (DPPs), timestamped notes, and direct Instructor Query Chat.",
    highlights: ["Teams Live Countdown & Attendance", "Free-Tier AI Study Copilot", "2-Way Faculty Query Thread"],
    icon: MessageSquareText,
  },
  {
    badge: "Step 3 of 4 • Alerts & Consistency",
    title: "Notifications, Daily Streaks & Profile",
    description:
      "Keep track of daily learning streaks right on your Dashboard, check the header Notification Bell for instructor replies or exam unlocks, and customize your public Scholar Profile.",
    highlights: ["Real-Time Notification Bell", "Daily Consistency Streaks", "Public Scholar Directory"],
    icon: Bell,
  },
  {
    badge: "Step 4 of 4 • Verified Credentials",
    title: "Proctored Certificates & Member Pass",
    description:
      "Pass your course final assessment to mint a cryptographically verifiable certificate (SL-2026-...), generate your digital Scholar ID Card, and share across LinkedIn, X, GitHub, DEV.to, Hashnode, and Notion.",
    highlights: ["Printable Archival PDF Certificates", "Custom Digital ID Card Studio", "One-Click Social & Dev Sharing"],
    icon: Award,
  },
];

export default function FirstTimeTourModal() {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    // Never pop up for casual guests on public pages — check authenticated user onboarding state only
    fetch("/api/auth/onboarding", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled) return;
        const data = json?.data;
        if (!data?.authenticated || !data?.userId || !data?.showTour) {
          return;
        }

        const userKey = `${USER_TOUR_PREFIX}${data.userId}`;
        try {
          if (localStorage.getItem(userKey)) {
            fetch("/api/auth/onboarding", { method: "POST" }).catch(() => {});
            return;
          }
          localStorage.setItem(userKey, new Date().toISOString());
        } catch {
          // Proceed via database onboardingSeenAt persistence even if storage is unavailable
        }

        fetch("/api/auth/onboarding", { method: "POST" }).catch(() => {});
        setOpen(true);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  const current = TOUR_STEPS[stepIndex];
  const StepIcon = current.icon;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SikshaLive Account Quick Overview"
      className="fixed inset-0 z-50 no-print flex items-center justify-center p-4 bg-[#084036]/45 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg bg-[#FAFBF8] text-[#084036] rounded-3xl border border-[#E6E8E0] shadow-[0_32px_80px_-16px_rgba(8,64,54,0.35)] overflow-hidden">
        <div className="bg-[#084036] text-white px-6 py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8EF3B8]">
                New Account Quick Start Overview
              </p>
              <h2 className="font-headline font-semibold text-base text-white">
                Welcome to Your SikshaLive Workspace
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close workspace overview"
            className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interactive Step Progress Pills */}
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`View ${s.badge}`}
                onClick={() => setStepIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIndex
                    ? "flex-1 bg-[#084036]"
                    : idx < stepIndex
                      ? "w-8 bg-[#147A65]"
                      : "w-6 bg-[#E6E8E0]"
                }`}
              />
            ))}
          </div>

          <div className="bg-white border border-[#E6E8E0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-semibold text-[#084036] uppercase tracking-wider">
                {current.badge}
              </span>
              <StepIcon className="w-5 h-5 text-[#147A65]" />
            </div>
            <h3 className="font-headline font-semibold text-lg text-[#084036]">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
              {current.description}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {current.highlights.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7FCEB] border border-[#A7EBC0] text-[11px] font-medium text-[#084036]"
                >
                  <Check className="w-3 h-3 text-[#147A65]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[#6D7D77] hover:text-[#084036] transition"
            >
              Skip Overview
            </button>

            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  className="btn-outline-forest px-3.5 py-2 text-xs gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              )}

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                  className="btn-forest px-5 py-2 text-xs gap-1.5"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-forest px-5 py-2 text-xs gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Finish Overview</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
