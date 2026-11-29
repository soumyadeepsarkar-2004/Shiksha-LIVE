/**
 * @module src/app/page.tsx
 * @description Public landing page & featured live batches showcase.
 */
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { Video, Users, Award, BookOpen, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default async function HomePage() {
  const session = await getCurrentSession();
  const courses = await getCatalogCourses(session?.sub);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#1E1B4B] border-b border-indigo-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-inner">
              SL
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white">Siksha<span className="text-amber-400">Live</span></span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-indigo-900/80 text-amber-300 border border-indigo-700">Batch Engine</span>
            </div>
          </div>

          <nav className="flex items-center space-x-4">
            <Link
              href="/courses"
              className="text-sm font-medium text-slate-200 hover:text-white transition px-3 py-1.5 rounded-lg hover:bg-white/10"
            >
              Courses & Batches
            </Link>

            {session ? (
              <div className="flex items-center space-x-3">
                {session.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg shadow-sm transition"
                  >
                    Admin Studio
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg shadow-sm transition"
                  >
                    My Learning
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-100 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg shadow transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#1E1B4B] via-[#241F5E] to-slate-900 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#F59E0B_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Dual-Mode Hybrid EdTech Delivery Architecture</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Coursera Structured Progression <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-amber-200">
              Meets Physics Wallah Live Energy
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            Engineered for high-density batch coaching with seamless <strong>Microsoft Teams</strong> live sessions, structured module unlocking, anti-cheat assessments, and cryptographically verified completion certificates.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/courses"
              className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-3.5 rounded-xl font-bold text-base shadow-lg hover:shadow-amber-500/25 transition transform hover:-translate-y-0.5"
            >
              <span>Explore Batches</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 px-6 py-3.5 rounded-xl font-semibold text-base transition"
            >
              <span>Demo Login Portal</span>
            </Link>
          </div>

          {/* Quick Pillar Badges */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <div className="w-9 h-9 rounded-lg bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center mb-3 text-indigo-300">
                <Users className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-bold text-white text-sm">Teams Live Batches</h3>
              <p className="text-xs text-slate-300 mt-1">Zero video bloat: direct scheduled Microsoft Teams links with automated attendance & formula notes.</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <div className="w-9 h-9 rounded-lg bg-teal-600/30 border border-teal-400/30 flex items-center justify-center mb-3 text-teal-300">
                <Video className="w-5 h-5 text-teal-400" />
              </div>
              <h3 className="font-bold text-white text-sm">Recorded + Live Hybrid</h3>
              <p className="text-xs text-slate-300 mt-1">Structured video modules paired with weekly live doubt clearance check-ins.</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
              <div className="w-9 h-9 rounded-lg bg-amber-600/30 border border-amber-400/30 flex items-center justify-center mb-3 text-amber-300">
                <Award className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="font-bold text-white text-sm">Verifiable Certificates</h3>
              <p className="text-xs text-slate-300 mt-1">Anti-cheat timed examinations and cryptographically unforgeable credentials with public lookup.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Active Batches & Courses</h2>
            <p className="text-sm text-slate-500 mt-1">Browse scheduled live coaching batches and hybrid curriculum offerings</p>
          </div>
          <Link
            href="/courses"
            className="mt-3 sm:mt-0 inline-flex items-center text-sm font-bold text-indigo-600 hover:text-indigo-800"
          >
            <span>View All Batches</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
            >
              {/* Card Header & Thumbnail */}
              <div className="h-40 bg-gradient-to-br from-indigo-950 to-slate-900 p-5 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[11px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 shadow-sm">
                    {course.batchTag}
                  </span>
                  {course.deliveryMode === "TEAMS_ONLY" ? (
                    <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-md bg-indigo-600 text-white">
                      Teams Live
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-md bg-teal-700 text-white">
                      Recorded + Live
                    </span>
                  )}
                </div>

                <div className="z-10">
                  <h3 className="font-bold text-white text-lg line-clamp-2 leading-snug">
                    {course.title}
                  </h3>
                </div>

                <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                  {course.description}
                </p>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mb-4">
                  <div className="flex items-center space-x-1.5">
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <span>{course.moduleCount} Modules</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Pass: {course.passingScorePct}%</span>
                  </div>
                </div>

                <div className="mt-auto">
                  {course.isEnrolled ? (
                    <Link
                      href={`/learn/${course.id}`}
                      className="w-full text-center block bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition"
                    >
                      Continue Learning ({course.progressPct}%)
                    </Link>
                  ) : (
                    <Link
                      href={`/courses/${course.slug}`}
                      className="w-full text-center block bg-indigo-950 hover:bg-indigo-900 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition"
                    >
                      View Syllabus & Enroll
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-white">SikshaLive</span>
            <span>— Dual-Mode Enterprise EdTech Infrastructure</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/verify/sample" className="hover:text-white transition">Verify Certificate</Link>
            <Link href="/login" className="hover:text-white transition">Admin Studio</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
