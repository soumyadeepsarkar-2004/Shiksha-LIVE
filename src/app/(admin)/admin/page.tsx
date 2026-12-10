/**
 * @module src/app/(admin)/admin/page.tsx
 * @description Admin Studio telemetry overview & courses management ledger in dark sapphire glass design.
 */
import Link from "next/link";
import { getAdminStats } from "@/services/admin.service";
import AdminCourseLedger from "@/components/admin/AdminCourseLedger";
import {
  BookOpen,
  Users,
  Award,
  Plus,
  Radio,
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

      {/* Courses Management Ledger */}
      <AdminCourseLedger courses={stats.recentCourses} />
    </div>
  );
}
