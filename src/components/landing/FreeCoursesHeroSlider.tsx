/**
 * @module src/components/landing/FreeCoursesHeroSlider.tsx
 * @description Auto-sliding Framer Motion showcase card displaying the latest FREE courses
 * inside the Apple-style Classroom window on the SikshaLive homepage.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Radio,
  Sparkles,
} from "lucide-react";

export interface FreeHeroCourseSlide {
  id: string;
  slug: string;
  title: string;
  batchTag: string;
  durationLabel?: string | null;
  description: string;
  deliveryMode: string;
  moduleCount: number;
  lessonCount: number;
  ctaLabel?: string;
  href?: string;
  badgeText?: string;
}

interface FreeCoursesHeroSliderProps {
  freeCourses: FreeHeroCourseSlide[];
}

const SLIDE_INTERVAL_MS = 3800;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 48 : -48,
    opacity: 0,
    scale: 0.97,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -48 : 48,
    opacity: 0,
    scale: 0.97,
  }),
};

export default function FreeCoursesHeroSlider({ freeCourses }: FreeCoursesHeroSliderProps) {
  const prefersReducedMotion = useReducedMotion();

  const slides: FreeHeroCourseSlide[] =
    freeCourses.length >= 2
      ? freeCourses
      : freeCourses.length === 1
      ? [
          ...freeCourses,
          {
            id: "free-masterclasses-promo",
            slug: "masterclasses",
            href: "/masterclasses",
            title: "Sunday Free Live Masterclasses & Exam Sprints",
            batchTag: "WEEKLY LIVE",
            durationLabel: "60 Mins Interactive",
            description:
              "Join live 1st-year faculty doubt marathons, crack PYQs, and grab Pro batch scholarship coupons.",
            deliveryMode: "TEAMS_ONLY",
            moduleCount: 1,
            lessonCount: 4,
            ctaLabel: "Reserve Free Seat",
            badgeText: "Free Session",
          },
        ]
      : [
          {
            id: "free-catalog-fallback",
            slug: "courses",
            href: "/courses?price=free",
            title: "Explore Free Starter Cohorts & Quizzes",
            batchTag: "FREE ACCESS",
            durationLabel: "Self-Paced + Live",
            description:
              "Start learning with structured modules, practice sets, and verifiable skill credentials at ₹0.",
            deliveryMode: "RECORDED_AND_LIVE",
            moduleCount: 4,
            lessonCount: 12,
            ctaLabel: "Browse Free Courses",
            badgeText: "Latest Free",
          },
          {
            id: "free-masterclasses-fallback",
            slug: "masterclasses",
            href: "/masterclasses",
            title: "Sunday Free Live Masterclasses & PYQ Sprints",
            batchTag: "LIVE EVENTS",
            durationLabel: "Weekly Sessions",
            description:
              "Reserve a free seat for upcoming 1st-year college masterclasses and live doubt clearing.",
            deliveryMode: "TEAMS_ONLY",
            moduleCount: 1,
            lessonCount: 4,
            ctaLabel: "Reserve Free Seat",
            badgeText: "Free Event",
          },
        ];

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const safeIndex = index % slides.length;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (paused || slides.length <= 1 || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, slides.length, prefersReducedMotion]);

  const goPrev = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % slides.length);
  };

  const targetHref = activeSlide.href || `/courses/${activeSlide.slug}`;

  return (
    <div
      className="md:col-span-5 bg-[#FAFBF8] text-[#084036] rounded-2xl p-4 sm:p-5 border border-[#E6E8E0] space-y-3 shadow-md"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Top Strip: Latest Free Courses Header + Slide Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#084036]">
          <Sparkles className="w-3.5 h-3.5 text-[#147A65] shrink-0" />
          <span>Latest Free Courses</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono font-semibold text-[#6D7D77] mr-0.5">
            {safeIndex + 1}/{slides.length}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous free course"
            className="w-6 h-6 rounded-full bg-white border border-[#E6E8E0] text-[#084036] hover:bg-[#F3F2E7] flex items-center justify-center transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next free course"
            className="w-6 h-6 rounded-full bg-white border border-[#E6E8E0] text-[#084036] hover:bg-[#F3F2E7] flex items-center justify-center transition"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sliding Course Card Viewport */}
      <div className="relative min-h-[192px] overflow-hidden rounded-xl">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={activeSlide.id}
            custom={direction}
            variants={slideVariants}
            initial={prefersReducedMotion ? false : "enter"}
            animate="center"
            exit={prefersReducedMotion ? undefined : "exit"}
            transition={{
              x: { type: "spring", stiffness: 320, damping: 28 },
              opacity: { duration: 0.22 },
              scale: { duration: 0.22 },
            }}
            drag={slides.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            onDragEnd={(_, info) => {
              if (info.offset.x < -45) goNext();
              else if (info.offset.x > 45) goPrev();
            }}
            className="bg-white border border-[#E6E8E0] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between min-h-[192px] shadow-xs cursor-grab active:cursor-grabbing"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[10px] font-semibold text-[#084036] uppercase tracking-wide">
                  {activeSlide.batchTag}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-bold uppercase tracking-wider">
                  {activeSlide.badgeText || (safeIndex === 0 ? "Latest • Free" : "Free")}
                </span>
              </div>

              <h3 className="font-headline font-semibold text-sm sm:text-[15px] leading-snug text-[#084036] line-clamp-2">
                {activeSlide.title}
              </h3>

              <p className="text-[11px] text-[#4B5B56] leading-relaxed line-clamp-2">
                {activeSlide.description}
              </p>
            </div>

            <div className="pt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#4B5B56]">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-[#147A65]" />
                  <span>
                    {activeSlide.moduleCount} {activeSlide.moduleCount === 1 ? "Week" : "Weeks"} •{" "}
                    {activeSlide.lessonCount} Lessons
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#084036]">
                  <Radio className="w-3 h-3 text-[#147A65]" />
                  <span>
                    {activeSlide.deliveryMode === "TEAMS_ONLY" ? "Live Teams" : "Recorded + Live"}
                  </span>
                </span>
              </div>

              <Link
                href={targetHref}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#084036] hover:bg-[#052E27] text-[#8EF3B8] text-xs font-semibold transition"
              >
                <span>{activeSlide.ctaLabel || "Enroll Free Now"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Interactive Progress Dots & View All Link */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setDirection(idx >= safeIndex ? 1 : -1);
                setIndex(idx);
              }}
              aria-label={`View free course ${idx + 1}: ${s.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === safeIndex ? "w-5 bg-[#084036]" : "w-1.5 bg-[#D1D7D0] hover:bg-[#147A65]"
              }`}
            />
          ))}
        </div>

        <Link
          href="/courses?price=free"
          className="text-[11px] font-semibold text-[#147A65] hover:text-[#084036] hover:underline whitespace-nowrap"
        >
          All Free Courses →
        </Link>
      </div>
    </div>
  );
}
