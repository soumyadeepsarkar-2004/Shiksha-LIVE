"use client";

/**
 * @module src/components/admin/CohortBroadcaster.tsx
 * @description Faculty Cohort Announcement Broadcaster in frosted glass design.
 */

import React, { useState } from "react";
import { Radio, Send, CheckCircle2, Loader2 } from "lucide-react";

interface CohortBroadcasterProps {
  courseId: string;
  courseTitle: string;
  batchTag: string;
}

export default function CohortBroadcaster({
  courseId,
  courseTitle,
  batchTag,
}: CohortBroadcasterProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"urgent" | "normal" | "exam">("urgent");
  const [status, setStatus] = useState<"idle" | "broadcasting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setStatus("broadcasting");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/notifications/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `[${batchTag}] ${title.trim()}`,
          message: message.trim(),
          type: "cohort",
          linkUrl: `/learn/${courseId}`,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setErrorMsg(json?.error?.message || "Failed to dispatch announcement.");
        setStatus("error");
        return;
      }

      const newAnnouncement = {
        id: `ann-${Date.now()}`,
        courseId,
        courseTitle,
        batchTag,
        title: title.trim(),
        message: message.trim(),
        priority,
        timestamp: "Just now",
        sentAt: new Date().toISOString(),
      };

      if (typeof window !== "undefined") {
        try {
          const existing = JSON.parse(
            localStorage.getItem("siksha_cohort_announcements") || "[]"
          );
          localStorage.setItem(
            "siksha_cohort_announcements",
            JSON.stringify([newAnnouncement, ...existing])
          );
        } catch {
          // Local storage fallback is non-critical when server broadcast succeeds
        }
      }

      setStatus("sent");
      setTitle("");
      setMessage("");

      setTimeout(() => setStatus("idle"), 4000);
    } catch {
      setErrorMsg("Network error while dispatching announcement.");
      setStatus("error");
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-sm rounded-3xl p-5 sm:p-6 space-y-5 text-[#084036]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E8E0]">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-[#8EF3B8]/60 text-[#084036] flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#084036]">
              Live Cohort Announcement Broadcaster
            </h3>
            <p className="text-[11px] text-[#4B5B56]">
              Broadcast urgent notifications to all students enrolled in <strong className="text-[#084036]">{batchTag}</strong>
            </p>
          </div>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-2.5 py-1 rounded-full">
          Real-Time Sync
        </span>
      </div>

      {status === "sent" && (
        <div className="p-3 bg-[#E7FCEB] border border-[#A7EBC0] text-[#084036] rounded-2xl text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0" />
          <span>
            Announcement successfully dispatched to all <strong>{batchTag}</strong> enrolled students!
          </span>
        </div>
      )}

      <form onSubmit={handleBroadcast} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5B56] mb-1">
              Broadcast Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Live Lecture starting in 15 mins • Teams Link refreshed"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5B56] mb-1">
              Urgency Tier
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input"
            >
              <option value="urgent">Urgent Live Alert</option>
              <option value="normal">Curriculum Update</option>
              <option value="exam">CBT Exam Schedule</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5B56] mb-1">
            Announcement Message
          </label>
          <textarea
            required
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter the broadcast message for students to view in their notification drawer..."
            className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="space-y-1">
            <span className="block text-[11px] text-[#6D7D77]">
              Delivered immediately to student notifications and workspace
            </span>
            {status === "error" && errorMsg && (
              <p className="text-xs font-medium text-red-700">{errorMsg}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={status === "broadcasting" || !title.trim() || !message.trim()}
            className="btn-forest space-x-1.5 px-5 py-2.5 text-xs disabled:opacity-50"
          >
            {status === "broadcasting" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Broadcasting...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Announcement</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
