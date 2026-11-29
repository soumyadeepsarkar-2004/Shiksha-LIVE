/**
 * @module src/components/admin/studio/StudioHeaderBar.tsx
 * @description Persistent top status bar with breadcrumbs, status pill, and student preview matching Stitch Screen 2.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, CheckCircle, Loader2, Sparkles, ChevronRight } from "lucide-react";

interface StudioHeaderBarProps {
  courseId: string;
  title: string;
  batchTag: string;
  deliveryMode: string;
  initialPublished: boolean;
}

export default function StudioHeaderBar({
  courseId,
  title,
  batchTag,
  deliveryMode,
  initialPublished,
}: StudioHeaderBarProps) {
  const [isPublished, setIsPublished] = useState(initialPublished);
  const [updating, setUpdating] = useState(false);

  const togglePublish = async () => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !isPublished }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsPublished(!isPublished);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between shadow-sm">
      {/* Breadcrumb Navigation matching Stitch Screen 2 */}
      <div className="flex items-center space-x-2 truncate pr-4 text-xs">
        <Link
          href="/admin"
          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <Link href="/admin" className="text-slate-500 hover:text-slate-800 font-medium">
          Courses
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
          {batchTag}
        </span>

        <h1 className="font-headline font-bold text-[#070235] text-sm truncate pl-1">
          {title}
        </h1>

        <span className="hidden md:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#4B41E1] shrink-0">
          {deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-3 shrink-0">
        <Link
          href={`/learn/${courseId}`}
          target="_blank"
          className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition shadow-sm"
        >
          <span>Preview as Student</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={togglePublish}
          disabled={updating}
          className={`inline-flex items-center space-x-1.5 text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition ${
            isPublished
              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
              : "bg-slate-200 hover:bg-slate-300 text-slate-700"
          }`}
        >
          {updating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5" />
          )}
          <span>{isPublished ? "Published (Live)" : "Draft (Unpublished)"}</span>
        </button>
      </div>
    </div>
  );
}
