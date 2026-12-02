/**
 * @module src/app/(admin)/admin/page.tsx
 * @description Admin Studio telemetry overview & courses management ledger in dark sapphire glass design.
 */
import Link from "next/link";
import { getAdminStats } from "@/services/admin.service";
import {
  BookOpen,
  Users,
  Award,
  Video,
  Plus,
  Edit,
  CheckCircle,
  Radio,
  TrendingUp,
} from "lucide-react";

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8 text-[#084036]">
      {/* Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[#E6E8E0] gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] font-semibold text-[11px] uppercase tracking-wider inline-block">
            Academic Operations Console
          </span>
          <h1 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036] tracking-tight mt-2">
            Admin Studio Overview
          </h1>
          <p className="text-xs text-[#4B5B56] mt-1">
            Real-time batch delivery metrics, operational telemetry, and curriculum governance.
          </p>
        </div>

        <Link
          href="/admin/courses/new"
          className="btn-forest gap-2 text-xs px-5 py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Course</span>
        </Link>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-5 shadow-sm space-y-2 hover:border-[#084036]/30 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
              Total Courses
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#8EF3B8]/60 text-[#084036] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-semibold text-2xl sm:text-3xl text-[#084036]">
            {stats.totalCourses}
          </div>
          <div className="text-[11px] text-[#4B5B56] font-medium">
            <span className="text-[#147A65] font-semibold">{stats.publishedCourses} published</span> •{" "}
            {stats.draftCourses} draft
          </div>
        </div>

        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-5 shadow-sm space-y-2 hover:border-[#084036]/30 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
              Live Delivery
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F2E7] text-[#084036] flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-semibold text-2xl sm:text-3xl text-[#084036]">
            {stats.teamsOnlyCourses} : {stats.hybridCourses}
          </div>
          <div className="text-[11px] text-[#4B5B56] font-medium">
            Teams Live vs Recorded+Live
          </div>
        </div>

        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-5 shadow-sm space-y-2 hover:border-[#084036]/30 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
              Total Enrollments
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F3F2E7] text-[#084036] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-semibold text-2xl sm:text-3xl text-[#084036]">
            {stats.totalEnrollments}
          </div>
          <div className="text-[11px] text-[#4B5B56] font-medium">
            Across {stats.totalStudents} registered scholars
          </div>
        </div>

        <div className="bg-[#084036] text-white rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8EF3B8]">
              Certificates Minted
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="font-headline font-semibold text-2xl sm:text-3xl text-white">
            {stats.totalCertificates}
          </div>
          <div className="text-[11px] text-[#C9E5DC] font-medium">
            Cryptographically verifiable
          </div>
        </div>
      </div>

      {/* Courses Management Table */}
      <div className="bg-white border border-[#E6E8E0] rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6E8E0] flex items-center justify-between bg-[#FAFBF8]">
          <h2 className="font-headline font-semibold text-base text-[#084036]">
            Managed Courses &amp; Cohorts
          </h2>
          <span className="text-xs font-medium text-[#6D7D77]">
            {stats.recentCourses.length} active records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3.5">Course / Title</th>
                <th className="px-6 py-3.5">Batch Tag</th>
                <th className="px-6 py-3.5">Delivery Mode</th>
                <th className="px-6 py-3.5">Curriculum</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8E0]">
              {stats.recentCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#6D7D77]">
                    <BookOpen className="w-8 h-8 text-[#147A65] mx-auto mb-2" />
                    <p className="font-semibold text-[#084036]">No courses created yet</p>
                    <p className="text-[#4B5B56] text-[11px] mt-0.5">
                      Click &quot;Create New Course&quot; above to launch your first batch and modular syllabus.
                    </p>
                  </td>
                </tr>
              ) : (
                stats.recentCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFBF8] transition">
                    <td className="px-6 py-4 font-semibold text-[#084036]">
                      <div className="font-headline font-semibold text-sm text-[#084036]">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-[#6D7D77] font-normal">
                        ID: {c.id.substring(0, 8)}...
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold text-[10px]">
                        {c.batchTag}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {c.deliveryMode === "TEAMS_ONLY" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#084036]">
                          <Video className="w-3.5 h-3.5 text-[#147A65]" />
                          <span>Teams Live</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#147A65]">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Recorded + Live</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[#4B5B56] font-medium">
                      {c._count.modules} Modules • {c._count.enrollments} Students
                    </td>
                    <td className="px-6 py-4">
                      {c.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-semibold">
                          <CheckCircle className="w-3 h-3" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] text-[#4B5B56] text-[10px] font-semibold border border-[#E6E8E0]">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/courses/${c.id}`}
                        className="btn-outline-forest gap-1.5 px-3.5 py-1.5 text-xs"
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
