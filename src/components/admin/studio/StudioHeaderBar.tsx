/**
 * @module src/components/admin/studio/StudioHeaderBar.tsx
 * @description Persistent top status bar with breadcrumbs, publish toggle, and student preview.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, CheckCircle, Loader2, ChevronRight } from "lucide-react";

interface StudioHeaderBarProps {
  courseId: string;
  title: string;
  batchTag: string;
  deliveryMode: string;
  initialPublished: boolean;
  onPublishedChange?: (next: boolean) => void;
}

export default function StudioHeaderBar({
  courseId,
  title,
  batchTag,
  deliveryMode,
  initialPublished,
  onPublishedChange,
}: StudioHeaderBarProps) {
  const [isPublished, setIsPublished] = useState(initialPublished);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setIsPublished(initialPublished);
  }, [initialPublished]);

  const togglePublish = async () => {
    const previous = isPublished;
    const next = !previous;
    setIsPublished(next);
    onPublishedChange?.(next);
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: next }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setIsPublished(previous);
        onPublishedChange?.(previous);
      }
    } catch (err) {
      console.error(err);
      setIsPublished(previous);
      onPublishedChange?.(previous);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-[#F3F2E7] border-b border-[#E6E8E0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-[#084036]">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 min-w-0 flex-1 text-xs">
        <Link
          href="/admin"
          className="p-1.5 text-[#084036] rounded-full bg-white hover:bg-[#FAFBF8] border border-[#E6E8E0] transition shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <Link href="/admin" className="hidden sm:inline text-[#4B5B56] hover:text-[#084036] font-medium shrink-0">
          Courses
        </Link>
        <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#6D7D77] shrink-0" />

        <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0] text-[#084036] shrink-0">
          {batchTag}
        </span>

        <h1 className="font-headline font-semibold text-[#084036] text-sm truncate pl-1">
          {title}
        </h1>

        <span className="hidden lg:inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#8EF3B8]/60 text-[#084036] shrink-0">
          {deliveryMode === "TEAMS_ONLY" ? "Teams Live" : "Recorded + Live"}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        <Link
          href={`/learn/${courseId}`}
          target="_blank"
          className="hidden sm:inline-flex btn-outline-forest space-x-1.5 text-xs px-3.5 py-1.5"
        >
          <span>Preview</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={togglePublish}
          disabled={updating}
          className={`inline-flex items-center space-x-1.5 text-xs font-semibold px-4 py-1.5 rounded-full transition border ${
            isPublished
              ? "bg-[#8EF3B8] border-[#084036]/15 hover:bg-[#74E9A5] text-[#084036]"
              : "bg-white border-[#E6E8E0] hover:bg-[#FAFBF8] text-[#4B5B56]"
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
