/**
 * @module src/components/admin/studio/TeamsScheduleTab.tsx
 * @description Dedicated editor for Microsoft Teams live class schedule and active banner toggle.
 */
"use client";

import { useState } from "react";
import { Save, Loader2, Check, Users, ExternalLink } from "lucide-react";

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
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Microsoft Teams Live Classroom</h2>
          <p className="text-xs text-slate-500">
            Configure live session topic, meeting URL, and active banner state for enrolled students
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700">Live Session Topic / Title</label>
          <input
            type="text"
            required
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="e.g. Cohort Masterclass — Rotational Dynamics & Moment of Inertia"
            className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Microsoft Teams Meeting URL (Protected)
          </label>
          <input
            type="url"
            required
            value={teamsMeetingUrl}
            onChange={(e) => setTeamsMeetingUrl(e.target.value)}
            placeholder="https://teams.microsoft.com/l/meetup-join/..."
            className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Scheduled Date & Time</label>
            <input
              type="datetime-local"
              value={scheduledAt ? new Date(scheduledAt).toISOString().slice(0, 16) : ""}
              onChange={(e) => setScheduledAt(e.target.value ? new Date(e.target.value).toISOString() : "")}
              className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
            />
          </div>

          <div className="flex flex-col justify-center pt-5">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-xs font-bold text-slate-800">
                Display Active Live Banner to Students
              </span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">Joining Notes / Agenda</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Keep formula notebook ready. Q&A chat will be open throughout..."
            className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
          />
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-slate-100">
          {saved ? (
            <span className="inline-flex items-center text-xs font-bold text-emerald-600">
              <Check className="w-4 h-4 mr-1" /> Teams schedule updated
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save Teams Schedule"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
