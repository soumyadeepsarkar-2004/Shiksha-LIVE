/**
 * @module src/app/(admin)/admin/page.tsx
 * @description Admin Studio telemetry overview & courses management ledger matching Stitch Screen 2.
 */
import Link from "next/link";
import { getAdminStats } from "@/services/admin.service";
import {
  BookOpen,
  Users,
  Award,
  Video,
  Plus,
  ExternalLink,
  Edit,
  CheckCircle,
  FileText,
  Radio,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
      {/* Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#EFF4FF] text-[#4B41E1] font-bold text-xs uppercase tracking-wider">
            Academic Operations Console
          </span>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-[#070235] tracking-tight mt-1.5">
            Admin Studio Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time batch delivery metrics, operational telemetry, and curriculum governance.
          </p>
        </div>

        <Link
          href="/admin/courses/new"
          className="inline-flex items-center gap-2 bg-[#070235] hover:bg-[#1E1B4B] text-white font-headline font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Create New Course</span>
        </Link>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-2 group hover:border-[#4B41E1]/40 transition">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Courses</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4B41E1] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-black text-2xl sm:text-3xl text-[#070235]">
            {stats.totalCourses}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            <span className="text-emerald-600 font-bold">{stats.publishedCourses} published</span> • {stats.draftCourses} draft
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-2 group hover:border-teal-500/40 transition">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Live Delivery</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-black text-2xl sm:text-3xl text-[#070235]">
            {stats.teamsOnlyCourses} : {stats.hybridCourses}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            Teams Live vs Recorded+Live
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-2 group hover:border-[#0056D2]/40 transition">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Enrollments</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0056D2] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-black text-2xl sm:text-3xl text-[#070235]">
            {stats.totalEnrollments}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            Across {stats.totalStudents} registered scholars
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-2 group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Certificates Minted</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-black text-2xl sm:text-3xl text-[#070235]">
            {stats.totalCertificates}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            Cryptographically verifiable
          </div>
        </div>
      </div>

      {/* Courses Management Table */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-headline font-bold text-base text-[#070235]">
            Managed Courses &amp; Cohorts
          </h2>
          <span className="text-xs font-semibold text-slate-400">
            {stats.recentCourses.length} active records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FF] border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-3.5">Course / Title</th>
                <th className="px-6 py-3.5">Batch Tag</th>
                <th className="px-6 py-3.5">Delivery Mode</th>
                <th className="px-6 py-3.5">Curriculum</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No courses created yet</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Click &quot;Create New Course&quot; above to launch your first batch and modular syllabus.
                    </p>
                  </td>
                </tr>
              ) : (
                stats.recentCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FF] transition">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="font-headline font-semibold text-sm text-[#070235]">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-slate-400 font-normal">
                        ID: {c.id.substring(0, 8)}...
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0056D2] font-bold text-[10px]">
                        {c.batchTag}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {c.deliveryMode === "TEAMS_ONLY" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B41E1]">
                          <Video className="w-3.5 h-3.5" />
                          <span>Teams Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Recorded + Live</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {c._count.modules} Modules • {c._count.enrollments} Students
                    </td>
                    <td className="px-6 py-4">
                      {c.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/courses/${c.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#070235] hover:bg-[#1E1B4B] text-white font-bold text-xs shadow-sm transition"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Studio</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
