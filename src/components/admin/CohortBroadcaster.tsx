"use client";

/**
 * @module src/components/admin/CohortBroadcaster.tsx
 * @description Faculty Cohort Announcement Broadcaster.
 * Empowers admins to push real-time alerts (Teams lecture link changes, DPP releases, AITS schedules)
 * directly to student dashboards and notification drawers.
 */

import React, { useState } from "react";
import { Radio, Send, CheckCircle2, AlertCircle, Bell, Sparkles, Loader2 } from "lucide-react";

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
  const [status, setStatus] = useState<"idle" | "broadcasting" | "sent">("idle");

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setStatus("broadcasting");

    try {
      // 1. Dispatch to server-side database broadcast endpoint
      await fetch("/api/notifications/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `[${batchTag}] ${title.trim()}`,
          message: message.trim(),
          type: "cohort",
          linkUrl: `/learn/${courseId}`,
        }),
      });

      // 2. Also record in local state for instantaneous studio preview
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
        } catch (err) {
          console.warn("Could not save cohort broadcast to storage", err);
        }
      }

      setStatus("sent");
      setTitle("");
      setMessage("");

      setTimeout(() => setStatus("idle"), 4000);
    } catch (err) {
      console.error("Failed to broadcast announcement:", err);
      setStatus("idle");
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#070235] flex items-center justify-center">
            <Radio className="w-4 h-4 text-[#0056D2]" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#070235]">
              Live Cohort Announcement Broadcaster
            </h3>
            <p className="text-[11px] text-slate-500">
              Broadcast urgent notifications to all students enrolled in <strong>{batchTag}</strong>
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0056D2] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
          Real-Time Sync
        </span>
      </div>

      {status === "sent" && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Announcement successfully dispatched to all <strong>{batchTag}</strong> enrolled students!
          </span>
        </div>
      )}

      <form onSubmit={handleBroadcast} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Broadcast Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Live Lecture starting in 15 mins • Teams Link refreshed"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#0056D2] focus:bg-white transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Urgency Tier
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#0056D2] focus:bg-white transition"
            >
              <option value="urgent">🔴 Urgent Live Alert</option>
              <option value="normal">🔵 Curriculum Update</option>
              <option value="exam">🟣 AITS Exam Schedule</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
            Announcement Message
          </label>
          <textarea
            required
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter the broadcast message for students to view in their notification drawer..."
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#0056D2] focus:bg-white transition"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-400">
            Delivered immediately to student notifications and workspace
          </span>
          <button
            type="submit"
            disabled={status === "broadcasting" || !title.trim() || !message.trim()}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#070235] hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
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
