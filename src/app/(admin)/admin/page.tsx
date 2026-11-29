/**
 * @module src/app/(admin)/admin/page.tsx
 * @description Admin Studio telemetry overview & courses management ledger.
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
} from "lucide-react";

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
      {/* Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Studio Overview</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time batch delivery metrics, operational telemetry, and curriculum governance
          </p>
        </div>

        <Link
          href="/admin/courses/new"
          className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Course</span>
        </Link>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Courses</span>
            <BookOpen className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.totalCourses}</div>
          <div className="text-[11px] text-slate-500">
            {stats.publishedCourses} published • {stats.draftCourses} draft
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Delivery Split</span>
            <Video className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {stats.teamsOnlyCourses} : {stats.hybridCourses}
          </div>
          <div className="text-[11px] text-slate-500">
            Teams Live vs Recorded+Live
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Enrollments</span>
            <Users className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.totalEnrollments}</div>
          <div className="text-[11px] text-slate-500">
            Across {stats.totalStudents} registered students
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Certificates Issued</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats.totalCertificates}</div>
          <div className="text-[11px] text-slate-500">Cryptographically verifiable</div>
        </div>
      </div>

      {/* Courses Management Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden space-y-0">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-base text-slate-900">Managed Courses & Batches</h2>
          <span className="text-xs text-slate-500">{stats.recentCourses.length} active records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-3">Course / Title</th>
                <th className="px-4 py-3">Batch Tag</th>
                <th className="px-4 py-3">Delivery Mode</th>
                <th className="px-4 py-3">Modules</th>
                <th className="px-4 py-3">Enrollments</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {stats.recentCourses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50/60 transition">
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-900 block">{course.title}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{course.slug}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-800">
                      {course.batchTag}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {course.deliveryMode === "TEAMS_ONLY" ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 text-indigo-800">
                        Teams Live
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-800">
                        Recorded + Live
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">{course._count.modules}</td>
                  <td className="px-4 py-4">{course._count.enrollments}</td>
                  <td className="px-4 py-4">
                    {course.isPublished ? (
                      <span className="inline-flex items-center text-emerald-700 text-[11px] font-bold">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Published
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px] font-semibold">Draft</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 rounded-lg text-xs font-bold transition"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Studio</span>
                    </Link>
                    <Link
                      href={`/learn/${course.id}`}
                      target="_blank"
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
                      title="Preview as Student"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
