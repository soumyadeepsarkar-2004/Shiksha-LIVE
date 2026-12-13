/**
 * @module src/app/(student)/courses/page.tsx
 * @description SikshaLive Academic Course Catalog & Programs Portal.
 * Redesigned with a luxury dark blue gradient, luminous white/blue glassmorphic cards,
 * and high-contrast educational badges.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import {
  BookOpen,
  Video,
  Users,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Radio,
  Zap,
  GraduationCap,
  Award,
  Layers,
  Search,
  X,
  Star,
} from "lucide-react";

export const metadata = {
  title: "Explore Courses & Live Cohorts | SikshaLive",
  description:
    "Browse live Microsoft Teams cohorts, hybrid recorded+live tracks, Daily Practice Problems, and verifiable SikshaLive credentials.",
};

export default async function CoursesCatalogPage({
  searchParams,
}: {
  searchParams: { mode?: string; batch?: string; q?: string; price?: string };
}) {
  const session = await getCurrentSession();
  const activeQuery = searchParams.q?.trim() || "";
  const activeMode = searchParams.mode || "";
  const activePrice = searchParams.price || "";
  const courses = await getCatalogCourses(
    session?.sub,
    searchParams.mode,
    searchParams.batch,
    searchParams.q,
    searchParams.price
  );

  const buildFilterHref = (mode?: string, price?: string) => {
    const params = new URLSearchParams();
    if (mode) params.set("mode", mode);
    if (price) params.set("price", price);
    if (activeQuery) params.set("q", activeQuery);
    const qs = params.toString();
    return qs ? `/courses?${qs}` : "/courses";
  };

  return (
    <div className="flex-1 w-full bg-[#FAFBF8] text-[#084036] relative min-h-screen">
      {/* Catalog Warm Sand Header Banner */}
      <div className="border-b border-[#E6E8E0] bg-[#F3F2E7] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex items-center space-x-2 text-xs text-[#4B5B56]">
            <Link href="/" className="hover:text-[#084036] transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#084036]">Explore Course Catalog</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-3 py-1 rounded-full inline-block">
                Academic &amp; Live Cohorts
              </span>
              <h1 className="font-headline text-2xl sm:text-4xl font-medium text-[#084036] tracking-[-0.025em] mt-2">
                All courses &amp; live programs
              </h1>
              <p className="text-xs sm:text-sm text-[#4B5B56] mt-1 max-w-xl">
                Explore structured cohorts with live interactive masterclasses, Daily Practice Problems (DPP), and verified cryptographic credentials.
              </p>
            </div>

            {/* Responsive Mode & Tier Filter Pills (preserving active search query) */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
              <div className="inline-flex flex-wrap p-1 bg-white border border-[#E6E8E0] rounded-2xl sm:rounded-full gap-1 text-xs shadow-sm">
                <Link
                  href={buildFilterHref(undefined, activePrice)}
                  className={`px-4 py-2 min-h-[38px] inline-flex items-center rounded-full transition font-medium whitespace-nowrap ${
                    !activeMode
                      ? "bg-[#084036] text-white"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  All Programs
                </Link>
                <Link
                  href={buildFilterHref("TEAMS_ONLY", activePrice)}
                  className={`px-4 py-2 min-h-[38px] inline-flex items-center rounded-full transition font-medium whitespace-nowrap ${
                    activeMode === "TEAMS_ONLY"
                      ? "bg-[#084036] text-white"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  Teams Live Only
                </Link>
                <Link
                  href={buildFilterHref("RECORDED_AND_LIVE", activePrice)}
                  className={`px-4 py-2 min-h-[38px] inline-flex items-center rounded-full transition font-medium whitespace-nowrap ${
                    activeMode === "RECORDED_AND_LIVE"
                      ? "bg-[#084036] text-white"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  Recorded + Live
                </Link>
              </div>

              <div className="inline-flex p-1 bg-white border border-[#E6E8E0] rounded-full gap-1 text-xs shadow-sm">
                <Link
                  href={buildFilterHref(activeMode, activePrice === "free" ? undefined : "free")}
                  className={`px-3.5 py-2 min-h-[38px] inline-flex items-center rounded-full transition font-medium whitespace-nowrap ${
                    activePrice === "free"
                      ? "bg-[#8EF3B8] text-[#084036] font-semibold"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  Free
                </Link>
                <Link
                  href={buildFilterHref(activeMode, activePrice === "paid" ? undefined : "paid")}
                  className={`px-3.5 py-2 min-h-[38px] inline-flex items-center rounded-full transition font-medium whitespace-nowrap ${
                    activePrice === "paid"
                      ? "bg-[#8EF3B8] text-[#084036] font-semibold"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  Pro Cohorts
                </Link>
              </div>
            </div>
          </div>

          {/* Dedicated Editorial Catalog Search Bar */}
          <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <form
              action="/courses"
              method="GET"
              className="flex items-center w-full max-w-2xl bg-white border border-[#E6E8E0] focus-within:border-[#084036] focus-within:ring-2 focus-within:ring-[#8EF3B8]/50 rounded-full p-1.5 pl-4 shadow-sm transition"
            >
              {activeMode && <input type="hidden" name="mode" value={activeMode} />}
              {activePrice && <input type="hidden" name="price" value={activePrice} />}
              <Search className="w-4 h-4 text-[#6D7D77] shrink-0 mr-2.5" />
              <input
                type="text"
                name="q"
                defaultValue={activeQuery}
                placeholder="Search courses, batches, or topics..."
                aria-label="Search courses and live cohorts"
                className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-[#084036] placeholder:text-[#6D7D77] focus:outline-none"
              />
              {activeQuery && (
                <Link
                  href={buildFilterHref(activeMode, activePrice)}
                  title="Clear search"
                  aria-label="Clear search query"
                  className="p-2 mr-1 rounded-full text-[#6D7D77] hover:text-[#084036] hover:bg-[#F3F2E7] transition shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="submit"
                className="btn-forest px-5 py-2.5 min-h-[38px] text-xs shrink-0"
              >
                Search
              </button>
            </form>

            <div className="text-xs text-[#4B5B56] shrink-0 flex items-center gap-2">
              <span className="font-semibold text-[#084036]">{courses.length}</span>
              <span>{courses.length === 1 ? "cohort available" : "cohorts available"}</span>
              {activeQuery && (
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0] text-[#084036] font-medium">
                  for &ldquo;{activeQuery}&rdquo;
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Courses */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-[#F4F3E8] border border-[#E6E8E0] p-10 sm:p-14 text-center space-y-6 max-w-2xl mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center mx-auto">
              <GraduationCap className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#084036] bg-white px-3 py-1 rounded-full border border-[#E6E8E0]">
                Curriculum Engine Ready
              </span>
              <h3 className="text-xl sm:text-2xl font-headline font-medium text-[#084036]">
                No cohorts match your filters
              </h3>
              <p className="text-xs text-[#4B5B56] leading-relaxed">
                The curriculum engine is active and awaiting faculty course publications. Reset filters or return home to explore other tracks.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/courses" className="btn-forest px-6 py-2.5 text-xs gap-1.5">
                <span>Reset All Filters</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/" className="btn-outline-forest px-6 py-2.5 text-xs">
                <span>Return Home</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E6E8E0] overflow-hidden shadow-[0_10px_28px_-14px_rgba(8,64,54,0.08)] hover:border-[#084036]/35 transition flex flex-col justify-between group"
              >
                <div>
                  {/* 16:9 Unobstructed Cover Image -> Always opens Course Details page */}
                  <Link
                    href={`/courses/${course.slug}`}
                    className="block aspect-[16/9] w-full bg-[#E7EFEA] relative overflow-hidden border-b border-[#E6E8E0]"
                  >
                    <img
                      src={resolveCourseCoverUrl(course)}
                      alt={course.title}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </Link>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036]">
                        {course.batchTag}
                      </span>
                      {course.deliveryMode === "TEAMS_ONLY" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#084036] text-[#8EF3B8]">
                          <Radio className="w-3 h-3 animate-pulse" />
                          <span>Teams Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036]">
                          <Sparkles className="w-3 h-3" />
                          <span>Recorded + Live</span>
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="block font-headline font-semibold text-[#084036] text-base line-clamp-2 leading-snug group-hover:text-[#147A65] transition-colors"
                    >
                      {course.title}
                    </Link>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#147A65]">
                        {course.deliveryMode === "TEAMS_ONLY" ? "Live Interactive Cohort" : "Comprehensive Track"}
                      </span>
                      <span className="text-[10px] font-semibold text-[#084036] bg-[#F3F2E7] px-2.5 py-0.5 rounded-full border border-[#E6E8E0] flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>Daily DPPs</span>
                      </span>
                    </div>

                    <p className="text-xs text-[#4B5B56] line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="pt-2 border-t border-[#E6E8E0] text-xs text-[#6D7D77] flex items-center justify-between gap-2">
                      <span>{course.moduleCount} Weeks Structured Track</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {course.reviewCount > 0 && course.averageRating !== null && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#084036] bg-[#F3F2E7] px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-[#084036] text-[#084036]" />
                            <span>
                              {course.averageRating} ({course.reviewCount})
                            </span>
                          </span>
                        )}
                        <span className="font-semibold text-[#084036]">{course.lessonCount} Items</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="p-4 bg-[#FAFBF8] border-t border-[#E6E8E0] flex items-center justify-between gap-2">
                  {course.isEnrolled ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                      <Link
                        href={`/courses/${course.slug}#reviews`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#084036] bg-white hover:bg-[#E7FCEB] border border-[#E6E8E0] px-2.5 py-1.5 rounded-full transition"
                      >
                        <Star className="w-3 h-3 text-[#147A65]" />
                        <span>{course.progressPct >= 100 ? "Details & Review" : "Overview"}</span>
                      </Link>
                      <Link
                        href={`/learn/${course.id}`}
                        className="inline-flex items-center gap-1 py-1.5 px-3 rounded-full bg-[#8EF3B8] hover:bg-[#76EAAC] text-xs font-semibold text-[#084036] transition"
                      >
                        <span>
                          {course.progressPct >= 100
                            ? "Completed • Revisit"
                            : `Resume (${course.progressPct}%)`}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm font-headline font-semibold text-[#084036]">
                        {course.pricePaise > 0
                          ? `₹${(course.pricePaise / 100).toLocaleString("en-IN")}`
                          : "Free Cohort"}
                      </span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="btn-forest px-4 py-2 min-h-[38px] text-xs gap-1"
                      >
                        <span>{course.pricePaise > 0 ? "Unlock Cohort" : "Try for free"}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
