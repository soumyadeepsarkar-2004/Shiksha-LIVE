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

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setErrorMsg(null);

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
      } else {
        setErrorMsg(data?.error?.message || "Failed to save Teams schedule.");
      }
    } catch {
      setErrorMsg("Network error saving Teams schedule.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-sm rounded-3xl p-5 sm:p-8 max-w-3xl space-y-6 text-[#084036]">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-2xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center font-bold shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-headline font-semibold text-[#084036]">Microsoft Teams Live Classroom</h2>
          <p className="text-xs text-[#4B5B56]">
            Configure live session topic, meeting URL, and active banner state for enrolled students
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
            {errorMsg}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#084036]">Live Session Topic / Title</label>
          <input
            type="text"
            required
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="e.g. Cohort Masterclass — Architecture & Live Problem Solving"
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">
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
            <label className="block text-xs font-semibold text-[#084036]">Scheduled Date &amp; Time</label>
            <input
              type="datetime-local"
              value={toLocalDateTimeInput(scheduledAt)}
              onChange={(e) => {
                if (!e.target.value) {
                  setScheduledAt("");
                  return;
                }
                const parsed = new Date(e.target.value);
                if (!Number.isNaN(parsed.getTime())) {
                  setScheduledAt(parsed.toISOString());
                }
              }}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-base sm:text-sm"
            />
          </div>

          <div className="flex flex-col justify-center sm:pt-5">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#084036] rounded"
              />
              <span className="text-xs font-semibold text-[#084036]">
                Display Active Live Banner to Students
              </span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">Joining Notes / Agenda</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Keep notebook ready. Q&A chat will be open throughout..."
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E0]">
          {saved ? (
            <span className="inline-flex items-center text-xs font-semibold text-[#147A65]">
              <Check className="w-4 h-4 mr-1" /> Teams schedule updated
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-forest space-x-2 text-xs px-5 py-2.5"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save Teams Schedule"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
