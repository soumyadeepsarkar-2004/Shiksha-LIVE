/**
 * @module src/components/admin/studio/StudioHeaderBar.tsx
 * @description Persistent top status bar with breadcrumbs, publish toggle, and student preview.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, CheckCircle, Loader2, ChevronRight } from "lucide-react";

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
    <div className="glass-nav px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 min-w-0 flex-1 text-xs">
        <Link
          href="/admin"
          className="p-1.5 text-slate-300 hover:text-white rounded-xl glass-subtle hover:bg-white/10 transition shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <Link href="/admin" className="hidden sm:inline text-slate-400 hover:text-white font-medium shrink-0">
          Courses
        </Link>
        <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-500 shrink-0" />

        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-300 shrink-0">
          {batchTag}
        </span>

        <h1 className="font-headline font-bold text-white text-sm truncate pl-1">
          {title}
        </h1>

        <span className="hidden lg:inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 shrink-0">
          {deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        <Link
          href={`/learn/${courseId}`}
          target="_blank"
          className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-bold text-slate-200 hover:text-white px-3.5 py-2 rounded-xl glass-subtle hover:bg-white/10 transition"
        >
          <span>Preview</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={togglePublish}
          disabled={updating}
          className={`inline-flex items-center space-x-1.5 text-xs font-bold px-3.5 sm:px-4 py-2 rounded-xl transition border ${
            isPublished
              ? "bg-emerald-500/20 border-emerald-400/40 hover:bg-emerald-500/30 text-emerald-200"
              : "glass-subtle hover:bg-white/10 text-slate-200"
          }`}
        >
          {updating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5" />
          )}
          <span>{isPublished ? "Published" : "Draft"}</span>
        </button>
      </div>
    </div>
  );
}
