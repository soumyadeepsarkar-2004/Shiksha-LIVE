/**
 * @module src/components/student/EnrollButton.tsx
 * @description Interactive enrollment button with optimistic transition and spinner.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, CheckCircle2 } from "lucide-react";

interface EnrollButtonProps {
  courseId: string;
  isEnrolled: boolean;
  isAuthenticated: boolean;
  progressPct?: number;
}

export default function EnrollButton({
  courseId,
  isEnrolled,
  isAuthenticated,
  progressPct = 0,
}: EnrollButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(isEnrolled);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/courses/${courseId}`);
      return;
    }

    if (enrolled) {
      router.push(`/learn/${courseId}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to enroll");
      }

      setEnrolled(true);
      router.push(`/learn/${courseId}`);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
      setLoading(false);
    }
  };

  if (enrolled) {
    return (
      <button
        onClick={() => router.push(`/learn/${courseId}`)}
        className="w-full inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition"
      >
        <CheckCircle2 className="w-5 h-5" />
        <span>Continue Learning ({progressPct}%)</span>
        <ArrowRight className="w-4 h-4 ml-1" />
      </button>
    );
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={loading}
      className="w-full inline-flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3.5 px-6 rounded-xl shadow-lg transition disabled:opacity-50"
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Enrolling...</span>
        </>
      ) : (
        <>
          <span>Enroll Now (Free Batch Access)</span>
          <ArrowRight className="w-4 h-4" />
        </>
      )}
    </button>
  );
}
