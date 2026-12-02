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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6 text-[#084036]">
      <div className="flex items-center space-x-3 pb-4 border-b border-[#E6E8E0]">
        <Link
          href="/admin"
          className="p-2 text-[#084036] bg-white hover:bg-[#F3F2E7] border border-[#E6E8E0] rounded-full transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-headline font-medium text-[#084036] tracking-tight">
            Enrollments &amp; Credential Ledger
          </h1>
          <p className="text-xs text-[#4B5B56]">
            Audit student learning milestones, proctored quiz attempt histories, and certificates
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#E6E8E0] rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6E8E0] bg-[#FAFBF8] flex items-center justify-between">
          <span className="font-semibold text-sm text-[#084036]">
            Registered Students ({students.length})
          </span>
        </div>

        <div className="overflow-x-auto">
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
              {students.map((student) => (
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
                            {att.scorePct}% ({att.passed ? "PASS" : "FAIL"})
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
      </div>
    </div>
  );
}
