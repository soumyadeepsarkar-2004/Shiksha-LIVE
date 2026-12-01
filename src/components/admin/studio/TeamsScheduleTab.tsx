/**
 * @module src/components/admin/studio/TeamsScheduleTab.tsx
 * @description Dedicated frosted glass editor for Microsoft Teams live class schedule and active banner toggle.
 */
"use client";

import { useState } from "react";
import { Save, Loader2, Check, Users } from "lucide-react";

interface TeamsScheduleTabProps {
  courseId: string;
  initialSchedule?: {
    sessionTitle: string;
    teamsMeetingUrl: string;
    scheduledAt?: string | null;
    isActive: boolean;
    notes?: string | null;
  } | null;
}

export default function TeamsScheduleTab({
  courseId,
  initialSchedule,
}: TeamsScheduleTabProps) {
  const [sessionTitle, setSessionTitle] = useState(initialSchedule?.sessionTitle || "");
  const [teamsMeetingUrl, setTeamsMeetingUrl] = useState(initialSchedule?.teamsMeetingUrl || "");
  const [scheduledAt, setScheduledAt] = useState(initialSchedule?.scheduledAt || "");
  const [isActive, setIsActive] = useState(initialSchedule?.isActive ?? true);
  const [notes, setNotes] = useState(initialSchedule?.notes || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/teams`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionTitle,
          teamsMeetingUrl,
          scheduledAt: scheduledAt || null,
          isActive,
          notes,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-8 max-w-3xl space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0056D2] to-sky-500 text-white flex items-center justify-center font-bold shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Microsoft Teams Live Classroom</h2>
          <p className="text-xs text-slate-400">
            Configure live session topic, meeting URL, and active banner state for enrolled students
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-200">Live Session Topic / Title</label>
          <input
            type="text"
            required
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="e.g. Cohort Masterclass — Rotational Dynamics & Moment of Inertia"
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-200">
            Microsoft Teams Meeting URL (Protected)
          </label>
          <input
            type="url"
            required
            value={teamsMeetingUrl}
            onChange={(e) => setTeamsMeetingUrl(e.target.value)}
            placeholder="https://teams.microsoft.com/l/meetup-join/..."
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-200">Scheduled Date &amp; Time</label>
            <input
              type="datetime-local"
              value={scheduledAt ? new Date(scheduledAt).toISOString().slice(0, 16) : ""}
              onChange={(e) => setScheduledAt(e.target.value ? new Date(e.target.value).toISOString() : "")}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <div className="flex flex-col justify-center sm:pt-5">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-sky-500 rounded"
              />
              <span className="text-xs font-bold text-slate-200">
                Display Active Live Banner to Students
              </span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-200">Joining Notes / Agenda</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Keep formula notebook ready. Q&A chat will be open throughout..."
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
          {saved ? (
            <span className="inline-flex items-center text-xs font-bold text-emerald-400">
              <Check className="w-4 h-4 mr-1" /> Teams schedule updated
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save Teams Schedule"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
