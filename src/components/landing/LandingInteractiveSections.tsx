"use client";

/**
 * @module src/components/landing/LandingInteractiveSections.tsx
 * @description Interactive sections for the SikshaLive landing page matching the Forest & Mint editorial aesthetic:
 * mobile menu toggle, interactive learning tracks carousel, and expandable FAQ accordion.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, ArrowRight, Menu, X } from "lucide-react";

const TRACKS = [
  {
    id: "live-cohorts",
    title: "Live Synchronous Masterclasses",
    desc: "Interactive mentor-led classes with real-time attendance and instant lecture replays.",
    href: "/courses?mode=TEAMS_ONLY",
  },
  {
    id: "hybrid-systems",
    title: "Structured Weekly Progression",
    desc: "Sequential milestone gates that ensure mastery before advancing to advanced topics.",
    href: "/courses?mode=RECORDED_AND_LIVE",
  },
  {
    id: "verified-certs",
    title: "Verifiable Scholar Credentials",
    desc: "Cryptographic certificates, public verification pages, and shareable scholar badges.",
    href: "/courses",
  },
  {
    id: "daily-dpp",
    title: "Daily Practice & Query Cell",
    desc: "Automated post-lecture diagnostic problem sets paired with faculty-answered doubts.",
    href: "/register",
  },
];

const FAQS = [
  {
    q: "What is SikshaLive and how do cohorts work?",
    a: "SikshaLive combines structured weekly modules, live interactive masterclasses, Daily Practice Problems (DPPs), and proctored assessments in one unified platform so learners progress step by step with real faculty support.",
  },
  {
    q: "Who are these programs designed for?",
    a: "Our cohorts are tailored for college students, graduates, and working professionals who want structured, mentor-backed training instead of unguided video playlists.",
  },
  {
    q: "Do I receive a verifiable certificate after completing a course?",
    a: "Yes. Passing your final assessment automatically mints a cryptographically coded SikshaLive Certificate with a public lookup link and shareable Scholar Profile showcasing your earned badges and exam score.",
  },
  {
    q: "How do I get my doubts resolved during a batch?",
    a: "Every lesson includes a built-in Academic Query Cell where students post questions, upvote key derivations, and receive direct faculty answers with instant notifications.",
  },
];

export function LandingMobileNav({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle navigation menu"
        aria-expanded={open}
        className="w-10 h-10 rounded-full border border-[#084036]/15 bg-white text-[#084036] hover:bg-[#F3F2E7] flex items-center justify-center transition"
      >
        {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 top-16 bg-[#084036]/20 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute left-0 right-0 top-16 bg-[#FAFBF8] border-b border-[#E6E8E0] shadow-lg px-4 py-4 space-y-3 z-50">
            <div className="flex flex-col space-y-1 text-sm font-medium text-[#084036]">
              <Link href="/courses" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Courses
              </Link>
              <Link href="/first-year" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                1st-Year Starter Hub
              </Link>
              <Link href="/masterclasses" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Sunday Live Masterclasses
              </Link>
              <Link href="/ambassadors" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Campus Ambassadors
              </Link>
              <Link href="/leaderboard" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Leaderboard
              </Link>
              <Link href="/id-card" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Scholar ID Card
              </Link>
              <Link href="/verify" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Verify Certificate
              </Link>
              <a href="#faq" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Support &amp; FAQ
              </a>
              <Link href="/contact" onClick={() => setOpen(false)} className="py-2.5 hover:text-[#147A65]">
                Contact Desk
              </Link>
            </div>

            <div className="pt-3 border-t border-[#E6E8E0] flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="w-full btn-forest py-3 text-xs gap-1.5"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="flex-1 btn-outline-forest py-3 text-xs"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="flex-1 btn-mint py-3 text-xs"
                  >
                    Try for free
                  </Link>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function LandingTracksCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TRACKS.length);
    }, 2400);

    return () => window.clearInterval(timer);
  }, []);

  const cardThemeSlots = [
    // Slot 0: Spotlight Forest Teal
    {
      container:
        "bg-[#084036] text-white border-[#147A65] shadow-[0_24px_48px_-14px_rgba(8,64,54,0.48)] -translate-y-2 scale-[1.02]",
      title: "text-white",
      desc: "text-[#C9E5DC]",
      primaryBtn: "bg-[#8EF3B8] text-[#084036] hover:bg-white",
      secondaryBtn: "border-white/40 text-white hover:bg-white/10",
    },
    // Slot 1: Fresh Mint Wave Trail
    {
      container:
        "bg-[#E7FCEB] text-[#084036] border-[#8EF3B8] shadow-[0_14px_32px_-12px_rgba(20,122,101,0.18)] -translate-y-1",
      title: "text-[#084036]",
      desc: "text-[#145345]",
      primaryBtn: "bg-[#084036] text-white hover:bg-[#052E27]",
      secondaryBtn: "border-[#084036]/30 text-[#084036] hover:bg-white",
    },
    // Slot 2: Pure Ivory Editorial
    {
      container:
        "bg-white text-[#084036] border-[#E6E8E0] shadow-[0_10px_24px_-12px_rgba(8,64,54,0.08)] translate-y-0",
      title: "text-[#084036]",
      desc: "text-[#4B5B56]",
      primaryBtn: "bg-[#084036] text-white hover:bg-[#052E27]",
      secondaryBtn: "border-[#084036]/25 text-[#084036] hover:border-[#084036]",
    },
    // Slot 3: Warm Cream Balance
    {
      container:
        "bg-[#FAFBF8] text-[#084036] border-[#D7DDD7] shadow-[0_10px_24px_-12px_rgba(8,64,54,0.06)] translate-y-0.5",
      title: "text-[#084036]",
      desc: "text-[#4B5B56]",
      primaryBtn: "bg-[#084036] text-white hover:bg-[#052E27]",
      secondaryBtn: "border-[#084036]/25 text-[#084036] hover:border-[#084036]",
    },
  ];

  return (
    <section id="tracks" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="relative rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0]/80 p-6 sm:p-10 lg:p-12 overflow-hidden">
        {/* Soft mint ambient wash at bottom */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-[radial-gradient(ellipse_at_bottom,rgba(142,243,184,0.35),transparent_72%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-headline font-medium text-2xl sm:text-3xl lg:text-4xl text-[#084036] tracking-[-0.025em]">
              Advance your learning fast
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56] max-w-sm">
              Select any learning pillar or watch our track cards cycle smoothly through each cohort capability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-2">
            {TRACKS.map((track, idx) => {
              const slotIndex = (idx - activeIndex + TRACKS.length) % TRACKS.length;
              const slot = cardThemeSlots[slotIndex];
              const isActive = slotIndex === 0;

              return (
                <div
                  key={track.id}
                  style={{ animationDelay: `${idx * 220}ms` }}
                  className="animate-track-wave"
                >
                  <div
                    onClick={() => setActiveIndex(idx)}
                    role="button"
                    tabIndex={0}
                    style={{ transitionDelay: `${idx * 95}ms` }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveIndex(idx);
                      }
                    }}
                    className={`cursor-pointer rounded-2xl border p-6 flex flex-col justify-between min-h-[240px] h-full transition-all duration-500 ease-out will-change-transform ${slot.container}`}
                  >
                    <div className="space-y-2.5 text-center">
                      <span
                        className={`inline-block text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full transition-colors duration-500 ${
                          isActive
                            ? "bg-[#8EF3B8]/20 text-[#8EF3B8]"
                            : "bg-[#084036]/8 text-[#147A65]"
                        }`}
                      >
                        Pillar 0{idx + 1}
                      </span>
                      <h3
                        className={`font-headline font-medium text-lg leading-snug transition-colors duration-500 ${slot.title}`}
                      >
                        {track.title}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed transition-colors duration-500 ${slot.desc}`}
                      >
                        {track.desc}
                      </p>
                    </div>

                    <div className="pt-6 flex flex-col items-center gap-2.5">
                      <Link
                        href="/register"
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-[145px] py-2 px-4 rounded-full text-xs font-medium text-center transition-colors duration-500 ${slot.primaryBtn}`}
                      >
                        Try for free
                      </Link>
                      <Link
                        href={track.href}
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-[145px] py-2 px-4 rounded-full text-xs font-medium text-center border transition-colors duration-500 ${slot.secondaryBtn}`}
                      >
                        Learn more
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Pagination Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {TRACKS.map((track, idx) => (
              <button
                key={track.id}
                type="button"
                aria-label={`Highlight ${track.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-7 bg-[#084036]"
                    : "w-2 bg-[#084036]/20 hover:bg-[#084036]/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-headline font-medium text-3xl sm:text-4xl text-[#084036] tracking-[-0.025em] leading-[1.12]">
            Frequently asked questions
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5B56] max-w-sm leading-relaxed">
            Find clear answers to common questions about our cohorts, verified certificates, and live mentorship experience.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#E6E8E0]">
          {FAQS.map((item, idx) => {
            const isOpen = idx === openIndex;
            return (
              <div key={item.q} className="py-4 sm:py-5 first:pt-0">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left group rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8EF3B8]"
                >
                  <span className="font-headline font-medium text-sm sm:text-base text-[#084036] group-hover:text-[#147A65] transition">
                    {item.q}
                  </span>
                  <span className="shrink-0 text-[#084036]">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs sm:text-sm text-[#4B5B56] leading-relaxed pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
