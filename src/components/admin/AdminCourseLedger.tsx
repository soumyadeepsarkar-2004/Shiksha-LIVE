/**
 * @module src/components/admin/AdminCourseLedger.tsx
 * @description Searchable, filterable, mobile-friendly Managed Courses ledger for the Admin Studio Overview.
 */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle,
  Edit,
  ExternalLink,
  Search,
  TrendingUp,
  Video,
} from "lucide-react";

interface CourseLedgerItem {
  id: string;
  slug: string;
  title: string;
  batchTag: string;
  deliveryMode: string;
  isPublished: boolean;
  pricePaise: number;
  _count: {
    modules: number;
    enrollments: number;
    certificates: number;
  };
}

export default function AdminCourseLedger({
  courses,
}: {
  courses: CourseLedgerItem[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [modeFilter, setModeFilter] = useState<"all" | "TEAMS_ONLY" | "RECORDED_AND_LIVE">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (statusFilter === "published" && !c.isPublished) return false;
      if (statusFilter === "draft" && c.isPublished) return false;
      if (modeFilter !== "all" && c.deliveryMode !== modeFilter) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.batchTag.toLowerCase().includes(q) &&
        !c.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, query, statusFilter, modeFilter]);

  return (
    <div className="bg-white border border-[#E6E8E0] rounded-3xl shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-[#E6E8E0] bg-[#FAFBF8] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline font-semibold text-base text-[#084036]">
            Managed Courses &amp; Cohorts
          </h2>
          <span className="text-xs font-medium text-[#6D7D77]">
            Showing {filtered.length} of {courses.length} cohorts
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6D7D77] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title, batch tag, or slug..."
              className="w-full pl-9 pr-3 py-2 glass-input rounded-xl text-base sm:text-xs"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              aria-label="Filter courses by status"
              className="px-3 py-2 glass-input rounded-xl text-base sm:text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as any)}
              aria-label="Filter courses by delivery mode"
              className="px-3 py-2 glass-input rounded-xl text-base sm:text-xs"
            >
              <option value="all">All Modes</option>
              <option value="TEAMS_ONLY">Teams Live Only</option>
              <option value="RECORDED_AND_LIVE">Recorded + Live</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center text-[#6D7D77]">
          <BookOpen className="w-8 h-8 text-[#147A65] mx-auto mb-2" />
          <p className="font-semibold text-[#084036]">
            {courses.length === 0 ? "No courses created yet" : "No courses match current filters"}
          </p>
          <p className="text-[#4B5B56] text-[11px] mt-0.5">
            {courses.length === 0
              ? 'Click "Create New Course" above to launch your first batch and modular syllabus.'
              : "Clear search or adjust filters to view all cohorts."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden divide-y divide-[#E6E8E0]">
            {filtered.map((c) => (
              <div key={c.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold text-[10px] mb-1">
                      {c.batchTag}
                    </span>
                    <h3 className="font-headline font-semibold text-sm text-[#084036]">
                      {c.title}
                    </h3>
                  </div>
                  {c.isPublished ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-semibold shrink-0">
                      <CheckCircle className="w-3 h-3" />
                      <span>Published</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] text-[#4B5B56] text-[10px] font-semibold border border-[#E6E8E0] shrink-0">
                      Draft
                    </span>
                  )}
                </div>

                <div className="text-[11px] text-[#4B5B56] flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{c.deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}</span>
                  <span>{c._count.modules} Modules</span>
                  <span>{c._count.enrollments} Students</span>
                  <span>{c.pricePaise > 0 ? `₹${Math.round(c.pricePaise / 100)}` : "Free"}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={`/admin/courses/${c.id}`}
                    className="btn-forest flex-1 gap-1.5 px-3 py-2 text-xs"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Open Studio</span>
                  </Link>
                  <Link
                    href={`/courses/${c.slug}`}
                    target="_blank"
                    className="btn-outline-forest gap-1 px-3 py-2 text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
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
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFBF8] transition">
                    <td className="px-6 py-4 font-semibold text-[#084036]">
                      <div className="font-headline font-semibold text-sm text-[#084036]">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-[#6D7D77] font-normal">
                        /{c.slug} • {c.pricePaise > 0 ? `₹${Math.round(c.pricePaise / 100).toLocaleString("en-IN")}` : "Free"}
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
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/courses/${c.slug}`}
                        target="_blank"
                        title="Open Public Course Page"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E6E8E0] hover:bg-[#F3F2E7] text-xs font-medium text-[#084036] transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/courses/${c.id}`}
                        className="btn-outline-forest gap-1.5 px-3.5 py-1.5 text-xs"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Studio</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
