/**
 * @module src/app/(student)/courses/[slug]/page.tsx
 * @description SikshaLive Academic Course Landing & Syllabus Detail Page in dark midnight sapphire glass design.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCourseBySlug } from "@/services/course.service";
import { getCourseReviewsBundle } from "@/services/review.service";
import { getLeaderboardSnapshot } from "@/services/leaderboard.service";
import EnrollButton from "@/components/student/EnrollButton";
import CourseReviewsSection from "@/components/student/CourseReviewsSection";
import LeaderboardBoard from "@/components/leaderboard/LeaderboardBoard";
import CopyProfileLinkButton from "@/components/student/CopyProfileLinkButton";
import {
  BookOpen,
  FileText,
  CheckCircle2,
  Clock,
  Award,
  ChevronRight,
  ChevronDown,
  GraduationCap,
  PlayCircle,
  Radio,
  Sparkles,
  Star,
  Share2,
} from "lucide-react";
import { buildOgImagePath } from "@/lib/og-url";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const course = await getCourseBySlug(params.slug);
  if (!course) {
    return {
      title: "Course Program | SikshaLive",
    };
  }

  const durationSuffix = course.durationLabel ? ` (${course.durationLabel})` : "";
  const title = `${course.title}${durationSuffix} — ${course.batchTag} | SikshaLive`;
  const description = course.description.slice(0, 160);
  const feeLabel =
    course.pricePaise > 0
      ? `INR ${Math.round(course.pricePaise / 100).toLocaleString("en-IN")}`
      : "Free Open Cohort";
  const ogImage = buildOgImagePath({
    kicker:
      course.deliveryMode === "TEAMS_ONLY"
        ? "LIVE INTERACTIVE COHORT"
        : "HYBRID VIDEO + LIVE TRACK",
    headline: course.title,
    subtitle: course.description,
    pills: [
      course.batchTag,
      ...(course.durationLabel ? [course.durationLabel] : []),
      feeLabel,
    ],
    footerLeft: "SikshaLive Academic Infrastructure",
    footerRight: `sikshalive.online/courses/${course.slug}`,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: course.title }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { checkout?: string };
}) {
  const session = await getCurrentSession();
  const course = await getCourseBySlug(params.slug, session?.sub, {
    includeUnpublished: session?.role === "ADMIN",
  });

  if (!course) {
    notFound();
  }

  const reviewBundle = await getCourseReviewsBundle(course.id, session?.sub);
  const cohortLeaderboard = await getLeaderboardSnapshot({
    limit: 8,
    viewerUserId: session?.sub,
    courseId: course.id,
  });

  const totalLessons = course.modules.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  );

  return (
    <div className="flex-1 bg-[#FAFBF8] text-[#084036] pb-28 md:pb-0">
      {searchParams?.checkout === "pending" && !course.isEnrolled && (
        <div className="bg-[#FFF8E6] border-b border-[#F4DF9F] px-4 py-3 text-center text-xs font-medium text-[#7A5400]">
          Payment confirmation is still processing — refresh in a few seconds if your cohort access has not unlocked yet.
        </div>
      )}
      {/* Warm Sand Hero Banner */}
      <div className="bg-[#F3F2E7] border-b border-[#E6E8E0] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs text-[#4B5B56] min-w-0 overflow-hidden">
              <Link href="/courses" className="hover:text-[#084036] transition whitespace-nowrap shrink-0">
                Course Catalog
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="font-semibold text-[#084036] whitespace-nowrap shrink-0">
                {course.batchTag}
              </span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[#084036] truncate min-w-0">{course.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#084036] bg-white border border-[#E6E8E0] px-3 py-1 rounded-full">
                {course.batchTag} Cohort
              </span>
              <span className="text-xs font-semibold text-[#084036] bg-[#8EF3B8] px-3 py-1 rounded-full">
                {course.deliveryMode === "TEAMS_ONLY" ? "Live Interactive Teams Cohort" : "Comprehensive Hybrid Track"}
              </span>
              {course.durationLabel && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#084036] bg-white border border-[#E6E8E0] px-3 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5 text-[#147A65]" />
                  <span>{course.durationLabel}</span>
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-medium tracking-[-0.025em] leading-[1.12] text-[#084036]">
              {course.title}
            </h1>

            <p className="text-[#4B5B56] text-sm leading-relaxed max-w-2xl font-normal">
              {course.description}
            </p>

            {/* Course Metadata Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs text-[#4B5B56]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6E8E0] font-semibold text-[#084036]">
                <Sparkles className="w-3.5 h-3.5 text-[#147A65]" />
                <span>Verified Curriculum</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6E8E0]">
                <BookOpen className="w-3.5 h-3.5 text-[#6D7D77]" />
                <span>
                  {course.modules.length} {course.modules.length === 1 ? "Syllabus Week" : "Syllabus Weeks"}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6E8E0]">
                <Award className="w-3.5 h-3.5 text-[#6D7D77]" />
                <span>Passing Grade: {course.passingScorePct}%</span>
              </div>
              {reviewBundle.reviewCount > 0 && reviewBundle.averageRating !== null && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6E8E0] font-semibold text-[#084036]">
                  <Star className="w-3.5 h-3.5 fill-[#084036] text-[#084036]" />
                  <span>
                    {reviewBundle.averageRating} ({reviewBundle.reviewCount}{" "}
                    {reviewBundle.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              )}
              <CopyProfileLinkButton
                path={`/courses/${course.slug}`}
                label="Share Course"
                copiedLabel="Link Copied!"
              />
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Check out "${course.title}" (${course.batchTag}) on SikshaLive — structured lectures, quizzes, AI Study Copilot, and verifiable certificates: https://sikshalive.online/courses/${course.slug}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7FCEB] border border-[#A7EBC0] text-[#084036] font-semibold hover:bg-[#8EF3B8]/60 transition"
              >
                <Share2 className="w-3.5 h-3.5 text-[#147A65]" />
                <span>Invite Classmates</span>
              </a>
            </div>

            {/* Verification Strip */}
            <div className="flex items-center space-x-3 pt-3">
              <div className="w-10 h-10 rounded-2xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <span className="text-[#6D7D77] block">Accredited by:</span>
                <span className="font-semibold text-[#084036] text-sm">
                  SikshaLive Academic Curriculum Board
                </span>
              </div>
            </div>
          </div>

          {/* Crisp White Enrollment Action Card */}
          <div className="bg-white rounded-3xl border border-[#E6E8E0] overflow-hidden shadow-[0_18px_40px_-14px_rgba(8,64,54,0.12)]">
            <div className="relative h-44 w-full bg-[#E7EFEA] border-b border-[#E6E8E0] overflow-hidden">
              <img
                src={course.coverUrl}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 top-0 p-3.5 flex items-center justify-between gap-2 bg-gradient-to-b from-[#084036]/45 to-transparent">
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-[#084036] shadow-xs">
                  {course.batchTag}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#8EF3B8] text-[#084036] shadow-xs">
                  {course.pricePaise > 0
                    ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                    : "Free Access"}
                </span>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-headline font-semibold text-lg text-[#084036]">
                  Enroll in this cohort
                </h3>
                <span className="text-xs font-semibold text-[#084036] bg-[#8EF3B8] px-3 py-1 rounded-full">
                  {course.pricePaise > 0
                    ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                    : "Free Access"}
                </span>
              </div>

            <p className="text-xs text-[#4B5B56] leading-relaxed">
              Full access to modular lectures, live broadcast sessions, Daily Practice Problems (DPP), lecture notes, and verifiable digital certification upon completion.
            </p>

            <div className="pt-2">
              <EnrollButton
                courseId={course.id}
                courseTitle={course.title}
                pricePaise={course.pricePaise}
                isEnrolled={course.isEnrolled}
                isAuthenticated={!!session}
                progressPct={course.enrollment?.progressPct || 0}
              />
            </div>

            <div className="pt-3 border-t border-[#E6E8E0] space-y-2.5 text-xs text-[#4B5B56]">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#084036]" />
                <span>Structured self-paced and scheduled live milestones</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-[#084036]" />
                <span>Verifiable Certificate upon passing ({course.passingScorePct}% required)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-[#084036]" />
                <span>Interactive Live Video &amp; Real-Time Doubt Cell</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#084036]" />
                <span>100% Online • Mobile &amp; Desktop Compatible</span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Program Highlights Matrix */}
      <div className="border-b border-[#E6E8E0] py-6 px-4 sm:px-6 lg:px-8 bg-[#FAFBF8]">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-[#E6E8E0] text-center space-y-1 shadow-sm">
            <span className="text-[11px] font-semibold text-[#147A65] uppercase tracking-wider block">
              Curriculum Modules
            </span>
            <div className="text-xl font-headline font-semibold text-[#084036]">{course.modules.length} Weeks</div>
            <span className="text-[11px] text-[#6D7D77]">Structured Progression</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-[#E6E8E0] text-center space-y-1 shadow-sm">
            <span className="text-[11px] font-semibold text-[#147A65] uppercase tracking-wider block">
              Learning Units
            </span>
            <div className="text-xl font-headline font-semibold text-[#084036]">{totalLessons} Items</div>
            <span className="text-[11px] text-[#6D7D77]">Videos, Notes &amp; DPPs</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-[#E6E8E0] text-center space-y-1 shadow-sm">
            <span className="text-[11px] font-semibold text-[#147A65] uppercase tracking-wider block">
              Doubt Support
            </span>
            <div className="text-xl font-headline font-semibold text-[#084036]">Real-time Cell</div>
            <span className="text-[11px] text-[#6D7D77]">Collaborative Q&amp;A</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-[#E6E8E0] text-center space-y-1 shadow-sm">
            <span className="text-[11px] font-semibold text-[#147A65] uppercase tracking-wider block">
              Certification
            </span>
            <div className="text-xl font-headline font-semibold text-[#084036]">Verifiable</div>
            <span className="text-[11px] text-[#6D7D77]">Cryptographic ID</span>
          </div>
        </div>
      </div>

      {/* Outcomes & Syllabus Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Outcome Overview Box */}
            <div className="p-6 rounded-3xl border border-[#E6E8E0] bg-white space-y-4 shadow-sm">
              <h2 className="text-xl font-headline font-medium text-[#084036]">
                Program Overview &amp; Learning Outcomes
              </h2>
              <p className="text-xs text-[#4B5B56] leading-relaxed">
                {course.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#084036] pt-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
                  <span>Modular week-by-week learning syllabus with prerequisite mastery</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
                  <span>Integrated Daily Practice Problems (DPP) with instantaneous scoring</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
                  <span>Real-time doubt clearing workspace with collaborative feedback</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0 mt-0.5" />
                  <span>Verifiable digital certificate upon meeting passing criteria</span>
                </div>
              </div>
            </div>

            {/* Modular Syllabus Section */}
            <div className="space-y-6">
              <div className="border-b border-[#E6E8E0] pb-3">
                <h2 className="text-2xl font-headline font-medium text-[#084036] tracking-tight">
                  Syllabus — Structured Curriculum
                </h2>
                <div className="text-xs text-[#6D7D77] mt-1 flex items-center space-x-3">
                  <span>{course.modules.length} Weeks</span>
                  <span>•</span>
                  <span>{totalLessons} learning items</span>
                  <span>•</span>
                  <span>Passing Score: {course.passingScorePct}%</span>
                </div>
              </div>

              {course.modules.length === 0 ? (
                <div className="p-8 rounded-3xl border border-[#E6E8E0] bg-white text-center space-y-2">
                  <BookOpen className="w-8 h-8 text-[#147A65] mx-auto" />
                  <p className="text-xs font-semibold text-[#084036]">Curriculum in Preparation</p>
                  <p className="text-[11px] text-[#6D7D77]">
                    The course syllabus modules and learning materials are currently being scheduled.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {course.modules.map((mod, index) => (
                    <details
                      key={mod.id}
                      open={index < 2}
                      className="group rounded-2xl border border-[#E6E8E0] bg-white shadow-sm overflow-hidden"
                    >
                      <summary className="list-none cursor-pointer p-5 flex items-center justify-between gap-3 hover:bg-[#FAFBF8] transition">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#147A65]">
                            Week {index + 1}
                          </span>
                          <h3 className="font-headline font-semibold text-base text-[#084036] mt-0.5">
                            {mod.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-[#6D7D77] font-medium whitespace-nowrap">
                            {mod.lessons.length} {mod.lessons.length === 1 ? "item" : "items"}
                          </span>
                          <ChevronDown className="w-4 h-4 text-[#4B5B56] transition-transform duration-200 group-open:rotate-180" />
                        </div>
                      </summary>

                      {mod.lessons.length > 0 && (
                        <div className="divide-y divide-[#E6E8E0] px-5 pb-4 border-t border-[#E6E8E0]">
                          {mod.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="py-2.5 flex items-center justify-between gap-3 text-xs text-[#084036]"
                            >
                              <div className="flex items-center space-x-2.5 min-w-0">
                                {lesson.type === "VIDEO" ? (
                                  <PlayCircle className="w-4 h-4 text-[#084036] shrink-0" />
                                ) : lesson.type === "TEAMS_SESSION" ? (
                                  <Radio className="w-4 h-4 text-[#147A65] shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-[#4B5B56] shrink-0" />
                                )}
                                <span className="font-medium truncate">{lesson.title}</span>
                              </div>
                              <div className="flex items-center space-x-2 shrink-0">
                                <span className="text-[11px] text-[#4B5B56] bg-[#F3F2E7] border border-[#E6E8E0] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                                  {lesson.type.replace("_", " ")}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </details>
                  ))}
                </div>
              )}
            </div>

            <CourseReviewsSection
              courseId={course.id}
              isEnrolled={course.isEnrolled}
              initialAverageRating={reviewBundle.averageRating}
              initialReviewCount={reviewBundle.reviewCount}
              initialReviews={reviewBundle.reviews}
            />

            <LeaderboardBoard
              initialSnapshot={cohortLeaderboard}
              showFullLink
              showCohortFilter={false}
              compact
              heading={`${course.batchTag} Cohort Leaderboard`}
              subtext={`Live rankings exclusively among scholars enrolled in ${course.title}.`}
            />
          </div>

          {/* Right Sidebar: Platform Accreditation & Policy */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#E6E8E0] p-6 space-y-4 bg-[#F4F3E8]">
              <div className="flex items-center space-x-2 text-[#084036]">
                <GraduationCap className="w-5 h-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Academic Accreditation
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-sm text-[#084036]">
                  SikshaLive Verified Program
                </h4>
                <p className="text-xs text-[#4B5B56] leading-relaxed">
                  Upon fulfilling the {course.passingScorePct}% passing score threshold across module quizzes and assessments, you will be awarded an immutable, verifiable certificate of completion.
                </p>
              </div>

              <div className="pt-2 border-t border-[#E6E8E0] text-xs text-[#4B5B56] space-y-2">
                <div className="flex items-center justify-between">
                  <span>Batch Tag:</span>
                  <strong className="text-[#084036] font-mono">{course.batchTag}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Delivery Mode:</span>
                  <strong className="text-[#084036]">
                    {course.deliveryMode === "TEAMS_ONLY" ? "Live Teams Cohort" : "Hybrid Recorded + Live"}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Passing Score:</span>
                  <strong className="text-[#084036]">{course.passingScorePct}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Enroll / Resume Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E6E8E0] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-8px_rgba(8,64,54,0.12)] no-print">
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65] block">
              {course.isEnrolled ? "Enrolled" : course.batchTag}
            </span>
            <span className="text-sm font-headline font-semibold text-[#084036] truncate block">
              {course.isEnrolled
                ? `${course.enrollment?.progressPct || 0}% completed`
                : course.pricePaise > 0
                ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                : "Free Cohort"}
            </span>
          </div>
          <div className="w-48 shrink-0">
            <EnrollButton
              courseId={course.id}
              courseTitle={course.title}
              pricePaise={course.pricePaise}
              isEnrolled={course.isEnrolled}
              isAuthenticated={!!session}
              progressPct={course.enrollment?.progressPct || 0}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
