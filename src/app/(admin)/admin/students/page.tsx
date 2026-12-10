/**
 * @module src/app/(admin)/admin/students/page.tsx
 * @description Administrative audit ledger of enrolled students, progress, and issued credentials.
 */
import Link from "next/link";
import { getStudentsLedger } from "@/services/admin.service";
import StudentsLedgerClient from "@/components/admin/StudentsLedgerClient";
import { ArrowLeft } from "lucide-react";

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

      <StudentsLedgerClient students={students} />
    </div>
  );
}
