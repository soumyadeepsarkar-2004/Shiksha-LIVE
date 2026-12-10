/**
 * @module src/components/admin/StudentsLedgerClient.tsx
 * @description Searchable, filterable, paginated Student & Credential Ledger with CSV export and mobile cards.
 */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import RevokeCertButton from "@/components/admin/RevokeCertButton";
import { Download, ExternalLink, Search, Users } from "lucide-react";

interface StudentRow {
  id: string;
  fullName: string;
  email: string;
  enrollments: Array<{
    id: string;
    progressPct: number;
    course: { id: string; title: string; batchTag: string };
  }>;
  quizAttempts: Array<{
    id: string;
    scorePct: number | null;
    passed: boolean;
    quiz: { course: { title: string } };
  }>;
  certificates: Array<{
    id: string;
    certificateCode: string;
  }>;
}

const PAGE_SIZE = 25;

export default function StudentsLedgerClient({
  students,
}: {
  students: StudentRow[];
}) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "enrolled" | "certified" | "unenrolled">("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (filterMode === "enrolled" && s.enrollments.length === 0) return false;
      if (filterMode === "certified" && s.certificates.length === 0) return false;
      if (filterMode === "unenrolled" && s.enrollments.length > 0) return false;
      if (
        q &&
        !s.fullName.toLowerCase().includes(q) &&
        !s.email.toLowerCase().includes(q) &&
        !s.certificates.some((c) => c.certificateCode.toLowerCase().includes(q)) &&
        !s.enrollments.some((e) => e.course.title.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [students, query, filterMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExportCsv = () => {
    const header = ["Name", "Email", "Enrolled Courses", "Certificates"];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filtered.map((s) => [
      escapeCsv(s.fullName),
      escapeCsv(s.email),
      escapeCsv(s.enrollments.map((e) => `${e.course.title} (${e.progressPct}%)`).join("; ") || "None"),
      escapeCsv(s.certificates.map((c) => c.certificateCode).join("; ") || "None"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sikshalive-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-[#E6E8E0] rounded-3xl shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-[#E6E8E0] bg-[#FAFBF8] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-sm text-[#084036]">
            Registered Scholars ({filtered.length} of {students.length})
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="btn-outline-forest gap-1.5 px-3.5 py-1.5 text-xs disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6D7D77] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, course, or SL-... certificate ID..."
              className="w-full pl-9 pr-3 py-2 glass-input rounded-xl text-base sm:text-xs"
            />
          </div>
          <select
            value={filterMode}
            onChange={(e) => {
              setFilterMode(e.target.value as any);
              setPage(1);
            }}
            aria-label="Filter scholars"
            className="px-3 py-2 glass-input rounded-xl text-base sm:text-xs"
          >
            <option value="all">All Scholars</option>
            <option value="enrolled">Enrolled in Cohorts</option>
            <option value="certified">Certificate Holders</option>
            <option value="unenrolled">Not Yet Enrolled</option>
          </select>
        </div>
      </div>

      {pageItems.length === 0 ? (
        <div className="px-6 py-12 text-center text-[#6D7D77]">
          <Users className="w-8 h-8 text-[#147A65] mx-auto mb-2" />
          <p className="font-semibold text-[#084036]">No scholars match your search</p>
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden divide-y divide-[#E6E8E0]">
            {pageItems.map((student) => (
              <div key={student.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-semibold text-sm text-[#084036] block truncate">
                      {student.fullName}
                    </span>
                    <span className="text-[11px] text-[#6D7D77] block truncate">
                      {student.email}
                    </span>
                  </div>
                  <Link
                    href={`/scholar/${student.id}`}
                    target="_blank"
                    className="btn-outline-forest px-2.5 py-1 text-[11px] gap-1 shrink-0"
                  >
                    <span>Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {student.enrollments.length > 0 && (
                  <div className="space-y-1">
                    {student.enrollments.map((enr) => (
                      <div key={enr.id} className="flex items-center justify-between gap-2 bg-[#FAFBF8] px-2.5 py-1.5 rounded-xl border border-[#E6E8E0]">
                        <span className="font-medium text-[#084036] truncate">{enr.course.title}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#8EF3B8]/60 text-[#084036] shrink-0">
                          {enr.progressPct}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {student.quizAttempts.length > 0 && (
                  <div className="space-y-1">
                    {student.quizAttempts.map((att) => (
                      <div key={att.id} className="flex items-center justify-between gap-2 bg-[#FAFBF8] px-2.5 py-1.5 rounded-xl border border-[#E6E8E0] text-[11px]">
                        <span className="font-medium text-[#084036] truncate">{att.quiz.course.title}</span>
                        <span
                          className={`font-semibold shrink-0 ${
                            att.passed ? "text-[#147A65]" : "text-red-600"
                          }`}
                        >
                          {att.scorePct ?? 0}% ({att.passed ? "PASS" : "FAIL"})
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {student.certificates.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {student.certificates.map((cert) => (
                      <div key={cert.id} className="inline-flex items-center gap-1.5 bg-[#E7FCEB] border border-[#A7EBC0] px-2.5 py-1 rounded-full">
                        <Link href={`/verify/${cert.certificateCode}`} target="_blank" className="font-mono text-[10px] font-semibold text-[#084036] underline">
                          {cert.certificateCode}
                        </Link>
                        <RevokeCertButton certId={cert.id} certCode={cert.certificateCode} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-3.5">Student Details</th>
                  <th className="px-4 py-3.5">Active Enrollments &amp; Progress</th>
                  <th className="px-4 py-3.5">Exam Attempts</th>
                  <th className="px-6 py-3.5">Certificates Issued</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8E0] font-medium text-[#4B5B56]">
                {pageItems.map((student) => (
                  <tr key={student.id} className="hover:bg-[#FAFBF8] transition">
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#084036]">{student.fullName}</span>
                        <Link
                          href={`/scholar/${student.id}`}
                          target="_blank"
                          title="Open Public Scholar Profile"
                          className="text-[#147A65] hover:text-[#084036]"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <span className="text-[11px] text-[#6D7D77] block">{student.email}</span>
                    </td>

                    <td className="px-4 py-4 align-top space-y-1.5">
                      {student.enrollments.length === 0 ? (
                        <span className="text-[#6D7D77] italic">No courses enrolled</span>
                      ) : (
                        student.enrollments.map((enr) => (
                          <div key={enr.id} className="flex items-center space-x-2">
                            <span className="font-semibold text-[#084036] truncate max-w-[200px]">
                              {enr.course.title}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#8EF3B8]/60 text-[#084036]">
                              {enr.progressPct}%
                            </span>
                          </div>
                        ))
                      )}
                    </td>

                    <td className="px-4 py-4 align-top space-y-1">
                      {student.quizAttempts.length === 0 ? (
                        <span className="text-[#6D7D77] italic">No attempts yet</span>
                      ) : (
                        student.quizAttempts.map((att) => (
                          <div key={att.id} className="text-[11px]">
                            <span className="font-semibold text-[#084036]">{att.quiz.course.title}:</span>{" "}
                            <span
                              className={`font-semibold ${
                                att.passed ? "text-[#147A65]" : "text-red-600"
                              }`}
                            >
                              {att.scorePct ?? 0}% ({att.passed ? "PASS" : "FAIL"})
                            </span>
                          </div>
                        ))
                      )}
                    </td>

                    <td className="px-6 py-4 align-top space-y-1">
                      {student.certificates.length === 0 ? (
                        <span className="text-[#6D7D77] italic">No certificates yet</span>
                      ) : (
                        student.certificates.map((cert) => (
                          <div key={cert.id} className="flex items-center space-x-2">
                            <span className="font-mono text-[10px] font-semibold text-[#084036] bg-[#E7FCEB] border border-[#A7EBC0] px-2.5 py-0.5 rounded-full">
                              {cert.certificateCode}
                            </span>
                            <Link
                              href={`/verify/${cert.certificateCode}`}
                              target="_blank"
                              className="text-[#147A65] hover:text-[#084036]"
                              title="Verify"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <RevokeCertButton certId={cert.id} certCode={cert.certificateCode} />
                          </div>
                        ))
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {totalPages > 1 && (
        <div className="px-6 py-3.5 border-t border-[#E6E8E0] bg-[#FAFBF8] flex items-center justify-between text-xs">
          <span className="text-[#6D7D77]">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="btn-outline-forest px-3 py-1.5 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="btn-outline-forest px-3 py-1.5 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
