/**
 * @module src/components/admin/studio/StudioHeaderBar.tsx
 * @description Persistent top status bar displaying course title, delivery mode badge,
 * publish toggle switch, and student preview link.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, CheckCircle, Loader2 } from "lucide-react";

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
    <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-3 truncate pr-4">
        <Link
          href="/admin"
          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-slate-950 flex-shrink-0">
          {batchTag}
        </span>
        <h1 className="font-bold text-slate-900 text-base truncate">{title}</h1>
        <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 flex-shrink-0">
          {deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
        </span>
      </div>

      <div className="flex items-center space-x-3 flex-shrink-0">
        <Link
          href={`/learn/${courseId}`}
          target="_blank"
          className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
        >
          <span>Preview Student View</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={togglePublish}
          disabled={updating}
          className={`inline-flex items-center space-x-1.5 text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-sm transition ${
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
          <span>{isPublished ? "Published" : "Draft (Unpublished)"}</span>
        </button>
      </div>
    </div>
  );
}
