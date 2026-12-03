"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  BookOpen,
  MessageSquareText,
  Bell,
  Award,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";

const GUEST_TOUR_KEY = "siksha_onboarding_tour_v2_guest";
const USER_TOUR_PREFIX = "siksha_onboarding_tour_v2_";

const TOUR_STEPS = [
  {
    badge: "Step 1 of 4 • Cohorts",
    title: "Explore Structured Live Cohorts",
    description:
      "Browse curated programs with transparent syllabi, video previews, and one-click free or Razorpay cohort enrollment.",
    icon: BookOpen,
    ctaLabel: "Browse Courses",
    ctaHref: "/courses",
  },
  {
    badge: "Step 2 of 4 • Direct Support",
    title: "Interactive Classroom & Instructor Chat",
    description:
      "Inside every enrolled course, watch lessons, solve Daily Practice Problems (DPPs), save timestamped notes, and chat directly with your course instructor in the Query Chat tab.",
    icon: MessageSquareText,
    ctaLabel: "Go to Dashboard",
    ctaHref: "/dashboard",
  },
  {
    badge: "Step 3 of 4 • Stay Synced",
    title: "Real-Time Notifications & Streaks",
    description:
      "Get instant bell alerts on welcome setup, cohort unlocks, instructor query replies, and certificate minting while tracking your daily study streak.",
    icon: Bell,
    ctaLabel: "Open Login / Sign Up",
    ctaHref: "/login",
  },
  {
    badge: "Step 4 of 4 • Credentials",
    title: "Cryptographically Verified Certificates",
    description:
      "Complete your curriculum and final assessment to mint a unique verifiable credential (SL-2026-...) that employers can verify anytime.",
    icon: Award,
    ctaLabel: "Verify Credentials",
    ctaHref: "/verify",
  },
];

export default function FirstTimeTourModal() {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const triggerGuestTourIfUnseen = () => {
      try {
        if (!localStorage.getItem(GUEST_TOUR_KEY)) {
          localStorage.setItem(GUEST_TOUR_KEY, new Date().toISOString());
          if (!cancelled) setOpen(true);
        }
      } catch {
        // Ignore storage errors
      }
    };

    fetch("/api/auth/onboarding", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled) return;
        const data = json?.data;
        if (data?.authenticated && data.userId) {
          setIsAuthenticated(true);
          if (data.showTour) {
            try {
              const userKey = `${USER_TOUR_PREFIX}${data.userId}`;
              if (!localStorage.getItem(userKey)) {
                localStorage.setItem(userKey, new Date().toISOString());
                fetch("/api/auth/onboarding", { method: "POST" }).catch(() => {});
                setOpen(true);
              }
            } catch {
              fetch("/api/auth/onboarding", { method: "POST" }).catch(() => {});
              setOpen(true);
            }
          }
        } else {
          triggerGuestTourIfUnseen();
        }
      })
      .catch(() => {
        if (!cancelled) triggerGuestTourIfUnseen();
      });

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
      aria-label="SikshaLive First-Time Platform Walkthrough"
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
                First-Time Quick Start Guide
              </p>
              <h2 className="font-headline font-semibold text-base text-white">
                Welcome to SikshaLive
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close walkthrough"
            className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Jump to ${s.badge}`}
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
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[#6D7D77] hover:text-[#084036] transition"
            >
              Skip Tour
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
                <Link
                  href={isAuthenticated && current.ctaHref === "/login" ? "/profile" : current.ctaHref}
                  onClick={() => setOpen(false)}
                  className="btn-forest px-5 py-2 text-xs gap-1.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
