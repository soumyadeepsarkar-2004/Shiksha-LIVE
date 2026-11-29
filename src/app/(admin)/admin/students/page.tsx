/**
 * @module src/app/(admin)/admin/students/page.tsx
 * @description Administrative audit ledger of enrolled students, progress, and issued credentials.
 */
import Link from "next/link";
import { getStudentsLedger } from "@/services/admin.service";
import { Users, Award, BookOpen, ExternalLink, ArrowLeft } from "lucide-react";

export default async function AdminStudentsLedgerPage() {
  const students = await getStudentsLedger();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
      <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
        <Link
          href="/admin"
          className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Enrollments & Credential Ledger
          </h1>
          <p className="text-xs text-slate-500">
            Audit student learning milestones, proctored quiz attempt histories, and certificates
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <span className="font-bold text-sm text-slate-900">Registered Students ({students.length})</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-3.5">Student Details</th>
                <th className="px-4 py-3.5">Active Enrollments & Progress</th>
                <th className="px-4 py-3.5">Exam Attempts</th>
                <th className="px-6 py-3.5">Certificates Issued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/60 transition">
                  <td className="px-6 py-4 align-top">
                    <span className="font-bold text-slate-900 block">{student.fullName}</span>
                    <span className="text-[11px] text-slate-400">{student.email}</span>
                  </td>

                  <td className="px-4 py-4 align-top space-y-1.5">
                    {student.enrollments.length === 0 ? (
                      <span className="text-slate-400 italic">No courses enrolled</span>
                    ) : (
                      student.enrollments.map((enr) => (
                        <div key={enr.id} className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-800 truncate max-w-[200px]">
                            {enr.course.title}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                            {enr.progressPct}%
                          </span>
                        </div>
                      ))
                    )}
                  </td>

                  <td className="px-4 py-4 align-top space-y-1">
                    {student.quizAttempts.length === 0 ? (
                      <span className="text-slate-400 italic">No attempts yet</span>
                    ) : (
                      student.quizAttempts.map((att) => (
                        <div key={att.id} className="text-[11px]">
                          <span className="font-semibold">{att.quiz.course.title}:</span>{" "}
                          <span
                            className={`font-bold ${
                              att.passed ? "text-emerald-600" : "text-red-500"
                            }`}
                          >
                            {att.scorePct}% ({att.passed ? "PASS" : "FAIL"})
                          </span>
                        </div>
                      ))
                    )}
                  </td>

                  <td className="px-6 py-4 align-top space-y-1">
                    {student.certificates.length === 0 ? (
                      <span className="text-slate-400 italic">No certificates yet</span>
                    ) : (
                      student.certificates.map((cert) => (
                        <div key={cert.id} className="flex items-center space-x-2">
                          <span className="font-mono text-[10px] font-bold text-slate-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            {cert.certificateCode}
                          </span>
                          <Link
                            href={`/verify/${cert.certificateCode}`}
                            target="_blank"
                            className="text-indigo-600 hover:text-indigo-800"
                            title="Verify"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))
                    )}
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
