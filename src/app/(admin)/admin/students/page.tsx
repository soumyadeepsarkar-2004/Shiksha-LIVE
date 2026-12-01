/**
 * @module src/app/(admin)/admin/students/page.tsx
 * @description Administrative audit ledger of enrolled students, progress, and issued credentials.
 */
import Link from "next/link";
import { getStudentsLedger } from "@/services/admin.service";
import RevokeCertButton from "@/components/admin/RevokeCertButton";
import { ExternalLink, ArrowLeft } from "lucide-react";

export default async function AdminStudentsLedgerPage() {
  const students = await getStudentsLedger();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
      <div className="flex items-center space-x-3 pb-4 border-b border-white/10">
        <Link
          href="/admin"
          className="p-2 text-slate-300 hover:text-white bg-white/[0.04] border border-white/10 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Enrollments &amp; Credential Ledger
          </h1>
          <p className="text-xs text-slate-400">
            Audit student learning milestones, proctored quiz attempt histories, and certificates
          </p>
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/10 rounded-3xl backdrop-blur-md shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <span className="font-bold text-sm text-white">
            Registered Students ({students.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.04] border-b border-white/10 text-slate-400 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-3.5">Student Details</th>
                <th className="px-4 py-3.5">Active Enrollments &amp; Progress</th>
                <th className="px-4 py-3.5">Exam Attempts</th>
                <th className="px-6 py-3.5">Certificates Issued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] font-medium text-slate-300">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-white/[0.03] transition">
                  <td className="px-6 py-4 align-top">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white">{student.fullName}</span>
                      <Link
                        href={`/scholar/${student.id}`}
                        target="_blank"
                        title="Open Public Scholar Profile"
                        className="text-sky-400 hover:text-sky-300"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                    <span className="text-[11px] text-slate-400 block">{student.email}</span>
                  </td>

                  <td className="px-4 py-4 align-top space-y-1.5">
                    {student.enrollments.length === 0 ? (
                      <span className="text-slate-500 italic">No courses enrolled</span>
                    ) : (
                      student.enrollments.map((enr) => (
                        <div key={enr.id} className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                            {enr.course.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-400/25">
                            {enr.progressPct}%
                          </span>
                        </div>
                      ))
                    )}
                  </td>

                  <td className="px-4 py-4 align-top space-y-1">
                    {student.quizAttempts.length === 0 ? (
                      <span className="text-slate-500 italic">No attempts yet</span>
                    ) : (
                      student.quizAttempts.map((att) => (
                        <div key={att.id} className="text-[11px]">
                          <span className="font-semibold text-slate-200">{att.quiz.course.title}:</span>{" "}
                          <span
                            className={`font-bold ${
                              att.passed ? "text-emerald-400" : "text-red-400"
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
                      <span className="text-slate-500 italic">No certificates yet</span>
                    ) : (
                      student.certificates.map((cert) => (
                        <div key={cert.id} className="flex items-center space-x-2">
                          <span className="font-mono text-[10px] font-bold text-sky-300 bg-sky-500/15 border border-sky-400/25 px-2 py-0.5 rounded-full">
                            {cert.certificateCode}
                          </span>
                          <Link
                            href={`/verify/${cert.certificateCode}`}
                            target="_blank"
                            className="text-sky-400 hover:text-sky-300"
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
      </div>
    </div>
  );
}
