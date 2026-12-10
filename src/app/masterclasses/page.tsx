/**
 * @module src/app/masterclasses/page.tsx
 * @description Public Sunday Free Live Masterclasses & Exam Survival Doubt Marathons Funnel Page.
 */
import type { Metadata } from "next";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import SikshaLogo from "@/components/brand/SikshaLogo";
import MasterclassRsvpForm from "@/components/outreach/MasterclassRsvpForm";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flame,
  Radio,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sunday Free Live Masterclasses & Exam Survival Sprints | SikshaLive",
  description:
    "Join free Sunday interactive live masterclasses and pre-exam survival doubt marathons for 1st-year college students, unlock PYQ quizzes, and earn scholarship coupons.",
};

export default async function MasterclassesPage() {
  const [session, liveEvents] = await Promise.all([
    getCurrentSession(),
    prisma.liveEvent.findMany({
      where: { isPublished: true },
      orderBy: { scheduledAt: "asc" },
      include: {
        targetCourse: { select: { title: true, slug: true, batchTag: true } },
        _count: { select: { rsvps: true } },
      },
      take: 12,
    }),
  ]);

  const formEvents = liveEvents.map((ev) => ({
    id: ev.id,
    title: ev.title,
    eventType: ev.eventType,
    scheduledLabel: new Date(ev.scheduledAt).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
  }));

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <SikshaLogo variant="light" size="md" subtitle="Live Masterclasses" />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session ? "/dashboard" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{session ? "Back to Dashboard" : "Back to Home"}</span>
              <span className="sm:hidden">{session ? "Dashboard" : "Home"}</span>
            </Link>
            <Link href="/courses" className="btn-forest px-3.5 sm:px-4 py-2 text-xs whitespace-nowrap">
              Explore Courses
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
                <Radio className="w-3.5 h-3.5" />
                <span>Every Sunday Live &amp; Exam Sprints</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] text-[11px] font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                <span>7–10 Days Pre-Exam Doubt Marathons</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-semibold tracking-tight leading-tight">
              Free Sunday Masterclasses &amp; Exam Survival Sprints
            </h1>

            <p className="text-sm sm:text-base text-[#4B5B56] leading-relaxed max-w-2xl">
              Designed for 1st-year college freshers and semester builders: learn difficult topics live from faculty mentors, crack high-weightage PYQs before university exams, and claim live Pro batch scholarship coupons.
            </p>

            {/* Scheduled Dynamic Events or Standing Pillars */}
            <div className="space-y-4 pt-2">
              {liveEvents.length > 0 ? (
                liveEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white rounded-3xl border border-[#E6E8E0] p-5 sm:p-6 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-bold uppercase tracking-wider">
                        {ev.eventType.replace("_", " ")}
                      </span>
                      <span className="text-xs font-medium text-[#4B5B56] inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#147A65]" />
                        <span>{ev._count.rsvps} registered</span>
                      </span>
                    </div>

                    <h2 className="text-lg font-headline font-semibold text-[#084036]">
                      {ev.title}
                    </h2>
                    <p className="text-xs text-[#4B5B56] leading-relaxed">{ev.description}</p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#084036] pt-1">
                      <span className="inline-flex items-center gap-1 bg-[#FAFBF8] border border-[#E6E8E0] px-2.5 py-1 rounded-full">
                        <Calendar className="w-3.5 h-3.5 text-[#147A65]" />
                        {new Date(ev.scheduledAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#FAFBF8] border border-[#E6E8E0] px-2.5 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5 text-[#147A65]" />
                        {ev.durationMin} mins • {ev.speakerName}
                      </span>
                      {ev.promoCouponCode && (
                        <span className="inline-flex items-center gap-1 bg-[#E7FCEB] border border-[#A7EBC0] px-2.5 py-1 rounded-full font-semibold">
                          <Tag className="w-3.5 h-3.5 text-[#147A65]" />
                          Pro Drop Coupon Included
                        </span>
                      )}
                    </div>

                    {ev.targetCourse && (
                      <div className="pt-1">
                        <Link
                          href={`/courses/${ev.targetCourse.slug}`}
                          className="text-xs font-semibold text-[#147A65] hover:underline"
                        >
                          Linked Cohort: {ev.targetCourse.title} ({ev.targetCourse.batchTag}) →
                        </Link>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-2.5 shadow-sm">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-bold uppercase tracking-wider">
                      Every Sunday
                    </span>
                    <h2 className="text-base font-headline font-semibold text-[#084036]">
                      Sunday Free Live Masterclass
                    </h2>
                    <p className="text-xs text-[#4B5B56] leading-relaxed">
                      1-hour interactive orientation &amp; core 1st-year concept session with live Q&amp;A and an exclusive Pro cohort scholarship coupon drop at session close.
                    </p>
                  </div>
                  <div className="bg-[#F4F3E8] rounded-3xl border border-[#E6E8E0] p-5 space-y-2.5 shadow-sm">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-bold uppercase tracking-wider">
                      7–10 Days Pre-Exam
                    </span>
                    <h2 className="text-base font-headline font-semibold text-[#084036]">
                      Exam Survival Doubt Marathon
                    </h2>
                    <p className="text-xs text-[#4B5B56] leading-relaxed">
                      High-yield PYQ walkthroughs, timed diagnostic MCQ sprints, and last-week faculty doubt resolution built to boost semester exam confidence.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Campus Partner Banner */}
            <div className="rounded-3xl bg-[#084036] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8EF3B8] uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>For Class Representatives &amp; Club Leads</span>
                </div>
                <p className="text-sm font-headline font-semibold">
                  Host a free workshop or exam marathon for your college batch
                </p>
              </div>
              <Link
                href="/ambassadors"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-[#8EF3B8] text-[#084036] text-xs font-semibold hover:bg-[#7CE4A8] transition shrink-0 whitespace-nowrap"
              >
                Become a Campus Partner
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <MasterclassRsvpForm
              events={formEvents}
              initialEmail={session?.email || ""}
              initialName={session?.fullName || ""}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
