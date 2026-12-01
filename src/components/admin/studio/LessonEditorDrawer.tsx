/**
 * @module src/components/admin/studio/LessonEditorDrawer.tsx
 * @description Frosted glass slide-over drawer for creating and editing polymorphic lesson items.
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
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#040816]/75 backdrop-blur-md flex justify-end">
      <div className="w-full max-w-xl bg-[#071026]/90 backdrop-blur-2xl border-l border-white/15 h-full shadow-2xl flex flex-col overflow-y-auto text-white">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.04]">
          <div className="min-w-0 pr-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
              {isEditing ? "Edit Lesson Item" : "Create New Lesson"}
            </span>
            <h3 className="font-bold text-base text-white truncate">
              {isEditing ? initialLesson.title : "New Curriculum Component"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-500/15 border border-red-400/30 rounded-xl text-xs text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-200">Lesson Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Session 03: Conservation of Angular Momentum"
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-200">Item Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => setType("TEAMS_SESSION")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "TEAMS_SESSION"
                    ? "bg-indigo-500/20 border-indigo-400/50 text-indigo-200"
                    : "glass-subtle text-slate-300 hover:bg-white/10"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Teams Live</span>
              </button>
              <button
                type="button"
                onClick={() => setType("VIDEO")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "VIDEO"
                    ? "bg-teal-500/20 border-teal-400/50 text-teal-200"
                    : "glass-subtle text-slate-300 hover:bg-white/10"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Recorded</span>
              </button>
              <button
                type="button"
                onClick={() => setType("STUDY_MATERIAL")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  type === "STUDY_MATERIAL"
                    ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                    : "glass-subtle text-slate-300 hover:bg-white/10"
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
            <div className="glass-card rounded-2xl p-4 space-y-2">
              <label className="block text-xs font-bold text-slate-200">
                Teams Session URL Override (Optional)
              </label>
              <input
                type="url"
                value={teamsJoinUrl}
                onChange={(e) => setTeamsJoinUrl(e.target.value)}
                placeholder="Leave blank to use course-level default Teams schedule"
                className="w-full px-3 py-2 glass-input rounded-xl text-xs"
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
            <label className="block text-xs font-bold text-slate-200">
              Session Notes / Markdown Guide
            </label>
            <textarea
              rows={4}
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              placeholder="Session agenda, important formulas, and discussion guidelines..."
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 glass-subtle hover:bg-white/10 rounded-xl text-xs font-bold text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-5 py-2 rounded-xl shadow-lg shadow-blue-500/20 transition"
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
