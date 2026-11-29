/**
 * @module src/components/admin/studio/LessonEditorDrawer.tsx
 * @description Slide-over drawer for creating and editing polymorphic lesson items.
 */
"use client";

import { useState } from "react";
import StreamVideoUploader from "./StreamVideoUploader";
import S3MaterialUploader from "./S3MaterialUploader";
import { X, Save, Loader2, Video, Users, FileText } from "lucide-react";

interface LessonEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  moduleId: string;
  initialLesson?: any | null;
  onSaved: () => void;
}

export default function LessonEditorDrawer({
  isOpen,
  onClose,
  moduleId,
  initialLesson,
  onSaved,
}: LessonEditorDrawerProps) {
  if (!isOpen) return null;

  const isEditing = !!initialLesson;

  const [title, setTitle] = useState(initialLesson?.title || "");
  const [type, setType] = useState<"VIDEO" | "TEAMS_SESSION" | "STUDY_MATERIAL">(
    initialLesson?.type || "TEAMS_SESSION"
  );
  const [contentMarkdown, setContentMarkdown] = useState(initialLesson?.contentMarkdown || "");
  const [streamVideoUid, setStreamVideoUid] = useState(initialLesson?.streamVideoUid || "");
  const [teamsJoinUrl, setTeamsJoinUrl] = useState(initialLesson?.teamsJoinUrl || "");
  const [materials, setMaterials] = useState<any[]>(initialLesson?.materials || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title,
      type,
      contentMarkdown: contentMarkdown || null,
      streamVideoUid: type === "VIDEO" ? streamVideoUid || null : null,
      teamsJoinUrl: type === "TEAMS_SESSION" ? teamsJoinUrl || null : null,
      materials: type === "STUDY_MATERIAL" ? materials : undefined,
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/lessons/${initialLesson.id}`
        : `/api/admin/modules/${moduleId}/lessons`;
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to save lesson");
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {isEditing ? "Edit Lesson Item" : "Create New Lesson"}
            </span>
            <h3 className="font-bold text-base text-slate-900">
              {isEditing ? initialLesson.title : "New Curriculum Component"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700">Lesson Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Session 03: Conservation of Angular Momentum"
              className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Item Type</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <button
                type="button"
                onClick={() => setType("TEAMS_SESSION")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "TEAMS_SESSION"
                    ? "bg-indigo-50 border-indigo-600 text-indigo-950"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Teams Live</span>
              </button>
              <button
                type="button"
                onClick={() => setType("VIDEO")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "VIDEO"
                    ? "bg-teal-50 border-teal-600 text-teal-950"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Recorded</span>
              </button>
              <button
                type="button"
                onClick={() => setType("STUDY_MATERIAL")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "STUDY_MATERIAL"
                    ? "bg-[#EBF3FF] border-[#0056D2] text-[#0056D2]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Notes / PDF</span>
              </button>
            </div>
          </div>

          {/* Type-Specific Sub-Controls */}
          {type === "VIDEO" && (
            <StreamVideoUploader
              value={streamVideoUid}
              onChange={(uid) => setStreamVideoUid(uid)}
            />
          )}

          {type === "TEAMS_SESSION" && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Teams Session URL Override (Optional)
              </label>
              <input
                type="url"
                value={teamsJoinUrl}
                onChange={(e) => setTeamsJoinUrl(e.target.value)}
                placeholder="Leave blank to use course-level default Teams schedule"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          )}

          {type === "STUDY_MATERIAL" && (
            <S3MaterialUploader
              materials={materials}
              onChange={(items) => setMaterials(items)}
            />
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Session Notes / Markdown Guide
            </label>
            <textarea
              rows={4}
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              placeholder="Session agenda, important formulas, and discussion guidelines..."
              className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center space-x-1.5 bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-xs px-5 py-2 rounded-xl shadow transition"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? "Saving..." : "Save Lesson"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
