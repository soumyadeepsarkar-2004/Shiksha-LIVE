/**
 * @module src/components/admin/studio/CourseSettingsTab.tsx
 * @description Course metadata, passing threshold, and delivery mode editor.
 */
"use client";

import { useState } from "react";
import { Save, Loader2, Check } from "lucide-react";

interface CourseSettingsTabProps {
  course: {
    id: string;
    title: string;
    batchTag: string;
    deliveryMode: string;
    description: string;
    passingScorePct: number;
    requiredCompletionPct: number;
  };
}

export default function CourseSettingsTab({ course }: CourseSettingsTabProps) {
  const [title, setTitle] = useState(course.title);
  const [batchTag, setBatchTag] = useState(course.batchTag);
  const [deliveryMode, setDeliveryMode] = useState(course.deliveryMode);
  const [description, setDescription] = useState(course.description);
  const [passingScorePct, setPassingScorePct] = useState(course.passingScorePct);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(course.requiredCompletionPct);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          batchTag,
          deliveryMode,
          description,
          passingScorePct,
          requiredCompletionPct,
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
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-3xl">
      <h2 className="text-lg font-bold text-slate-900 mb-1">Course Overview & Governance</h2>
      <p className="text-xs text-slate-500 mb-6">
        Configure batch nomenclature, progression criteria, and delivery format
      </p>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700">Course Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Batch Tag</label>
            <input
              type="text"
              required
              value={batchTag}
              onChange={(e) => setBatchTag(e.target.value)}
              className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Delivery Mode</label>
            <select
              value={deliveryMode}
              onChange={(e) => setDeliveryMode(e.target.value)}
              className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
            >
              <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
              <option value="RECORDED_AND_LIVE">Recorded + Live (Hybrid)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-700">Passing Score (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={passingScorePct}
              onChange={(e) => setPassingScorePct(parseInt(e.target.value) || 70)}
              className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Required Completion (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={requiredCompletionPct}
              onChange={(e) => setRequiredCompletionPct(parseInt(e.target.value) || 100)}
              className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-slate-100">
          {saved ? (
            <span className="inline-flex items-center text-xs font-bold text-emerald-600">
              <Check className="w-4 h-4 mr-1" /> Settings saved successfully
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
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
