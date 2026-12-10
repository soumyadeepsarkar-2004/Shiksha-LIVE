/**
 * @module src/components/admin/studio/LessonEditorDrawer.tsx
 * @description Frosted glass slide-over drawer for creating and editing polymorphic lesson items.
 */
"use client";

import { useEffect, useState } from "react";
import StreamVideoUploader from "./StreamVideoUploader";
import S3MaterialUploader from "./S3MaterialUploader";
import { X, Save, Loader2, Video, Users, FileText } from "lucide-react";

interface LessonEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  moduleId: string;
  initialLesson?: any | null;
  onSaved: (savedLesson: any, isEdit: boolean, targetModuleId: string) => void;
}

export default function LessonEditorDrawer({
  isOpen,
  onClose,
  moduleId,
  initialLesson,
  onSaved,
}: LessonEditorDrawerProps) {
  const isEditing = !!initialLesson;

  const [title, setTitle] = useState(initialLesson?.title || "");
  const [type, setType] = useState<"VIDEO" | "TEAMS_SESSION" | "STUDY_MATERIAL">(
    initialLesson?.type || "TEAMS_SESSION"
  );
  const [contentMarkdown, setContentMarkdown] = useState(initialLesson?.contentMarkdown || "");
  const [streamVideoUid, setStreamVideoUid] = useState(initialLesson?.streamVideoUid || "");
  const [videoDurationSec, setVideoDurationSec] = useState<string>(
    initialLesson?.videoDurationSec !== null && initialLesson?.videoDurationSec !== undefined
      ? String(initialLesson.videoDurationSec)
      : ""
  );
  const [minVideoWatchPct, setMinVideoWatchPct] = useState<string>(
    initialLesson?.minVideoWatchPct !== null && initialLesson?.minVideoWatchPct !== undefined
      ? String(initialLesson.minVideoWatchPct)
      : ""
  );
  const [teamsJoinUrl, setTeamsJoinUrl] = useState(initialLesson?.teamsJoinUrl || "");
  const [materials, setMaterials] = useState<any[]>(initialLesson?.materials || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initialLesson?.title || "");
    setType(initialLesson?.type || "TEAMS_SESSION");
    setContentMarkdown(initialLesson?.contentMarkdown || "");
    setStreamVideoUid(initialLesson?.streamVideoUid || "");
    setVideoDurationSec(
      initialLesson?.videoDurationSec !== null && initialLesson?.videoDurationSec !== undefined
        ? String(initialLesson.videoDurationSec)
        : ""
    );
    setMinVideoWatchPct(
      initialLesson?.minVideoWatchPct !== null && initialLesson?.minVideoWatchPct !== undefined
        ? String(initialLesson.minVideoWatchPct)
        : ""
    );
    setTeamsJoinUrl(initialLesson?.teamsJoinUrl || "");
    setMaterials(initialLesson?.materials || []);
    setError(null);
  }, [initialLesson, moduleId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const parsedDuration = videoDurationSec.trim() ? parseInt(videoDurationSec.trim(), 10) : null;
    const parsedWatchOverride = minVideoWatchPct.trim()
      ? Math.min(Math.max(parseInt(minVideoWatchPct.trim(), 10), 0), 100)
      : null;

    const payload = {
      title: title.trim(),
      type,
      contentMarkdown: contentMarkdown || null,
      streamVideoUid: type === "VIDEO" ? streamVideoUid || null : null,
      videoDurationSec:
        type === "VIDEO" && parsedDuration !== null && !Number.isNaN(parsedDuration)
          ? Math.max(0, parsedDuration)
          : null,
      minVideoWatchPct:
        type === "VIDEO" && parsedWatchOverride !== null && !Number.isNaN(parsedWatchOverride)
          ? parsedWatchOverride
          : null,
      teamsJoinUrl: type === "TEAMS_SESSION" ? teamsJoinUrl || null : null,
      materials: type === "STUDY_MATERIAL" ? materials : undefined,
    };

    try {
      if (isEditing) {
        const res = await fetch(`/api/admin/lessons/${initialLesson.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success || !data?.data?.lesson) {
          throw new Error(data?.error?.message || "Failed to update lesson");
        }
        onSaved(data.data.lesson, true, moduleId);
        onClose();
        return;
      }

      const res = await fetch(`/api/admin/modules/${moduleId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to save lesson");
      }

      onSaved(data.data.lesson, false, moduleId);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#084036]/45 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-white border-l border-[#E6E8E0] h-full shadow-2xl flex flex-col overflow-y-auto text-[#084036]">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#E6E8E0] flex items-center justify-between bg-[#F3F2E7]">
          <div className="min-w-0 pr-3">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
              {isEditing ? "Edit Lesson Item" : "Create New Lesson"}
            </span>
            <h3 className="font-semibold text-base text-[#084036] truncate">
              {isEditing ? initialLesson.title : "New Curriculum Component"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#4B5B56] hover:text-[#084036] rounded-full hover:bg-white transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Lesson Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Session 03: Architecture & Live Q&A"
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Item Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => setType("TEAMS_SESSION")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                  type === "TEAMS_SESSION"
                    ? "bg-[#084036] border-[#084036] text-white"
                    : "bg-[#FAFBF8] border-[#E6E8E0] text-[#4B5B56] hover:bg-[#F3F2E7]"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Teams Live</span>
              </button>
              <button
                type="button"
                onClick={() => setType("VIDEO")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                  type === "VIDEO"
                    ? "bg-[#084036] border-[#084036] text-white"
                    : "bg-[#FAFBF8] border-[#E6E8E0] text-[#4B5B56] hover:bg-[#F3F2E7]"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Recorded</span>
              </button>
              <button
                type="button"
                onClick={() => setType("STUDY_MATERIAL")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                  type === "STUDY_MATERIAL"
                    ? "bg-[#084036] border-[#084036] text-white"
                    : "bg-[#FAFBF8] border-[#E6E8E0] text-[#4B5B56] hover:bg-[#F3F2E7]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Notes / PDF</span>
              </button>
            </div>
          </div>

          {/* Type-Specific Sub-Controls */}
          {type === "VIDEO" && (
            <div className="space-y-4">
              <StreamVideoUploader
                value={streamVideoUid}
                onChange={(uid) => setStreamVideoUid(uid)}
              />

              <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#084036]">
                    Watch-Time Override (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={minVideoWatchPct}
                    onChange={(e) => setMinVideoWatchPct(e.target.value)}
                    placeholder="Blank = inherit course rule"
                    className="mt-1 w-full px-3 py-2 glass-input rounded-xl text-xs"
                  />
                  <div className="flex items-center gap-2 mt-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setMinVideoWatchPct("")}
                      className="text-[#147A65] hover:underline font-medium"
                    >
                      Inherit Course Rule
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setMinVideoWatchPct("0")}
                      className="text-[#4B5B56] hover:underline font-medium"
                    >
                      Exempt (0%)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#084036]">
                    Duration (Seconds, Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={86400}
                    value={videoDurationSec}
                    onChange={(e) => setVideoDurationSec(e.target.value)}
                    placeholder="Auto / e.g. 600"
                    className="mt-1 w-full px-3 py-2 glass-input rounded-xl text-xs"
                  />
                  <span className="block mt-1.5 text-[10px] text-[#6D7D77]">
                    Helps measure % accurately on Stream iframes.
                  </span>
                </div>
              </div>
            </div>
          )}

          {type === "TEAMS_SESSION" && (
            <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-2">
              <label className="block text-xs font-semibold text-[#084036]">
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
            <label className="block text-xs font-semibold text-[#084036]">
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

          <div className="pt-4 border-t border-[#E6E8E0] flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline-forest px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-forest space-x-1.5 text-xs px-5 py-2"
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
