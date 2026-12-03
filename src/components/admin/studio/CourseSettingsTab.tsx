/**
 * @module src/components/admin/studio/CourseSettingsTab.tsx
 * @description Course metadata, passing threshold, and delivery mode editor in frosted glass design.
 */
"use client";

import { useState } from "react";
import { Save, Loader2, Check } from "lucide-react";

interface CourseSettingsTabProps {
  course: {
    id: string;
    title: string;
    batchTag: string;
    durationLabel?: string | null;
    deliveryMode: string;
    description: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    pricePaise?: number;
  };
  onCourseUpdated?: (patch: {
    title: string;
    batchTag: string;
    durationLabel: string | null;
    deliveryMode: string;
    description: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    pricePaise: number;
  }) => void;
}

export default function CourseSettingsTab({ course, onCourseUpdated }: CourseSettingsTabProps) {
  const [title, setTitle] = useState(course.title);
  const [batchTag, setBatchTag] = useState(course.batchTag);
  const [durationLabel, setDurationLabel] = useState(course.durationLabel || "");
  const [deliveryMode, setDeliveryMode] = useState(course.deliveryMode);
  const [description, setDescription] = useState(course.description);
  const [passingScorePct, setPassingScorePct] = useState(course.passingScorePct);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(course.requiredCompletionPct);
  const [priceInr, setPriceInr] = useState(Math.round((course.pricePaise ?? 0) / 100));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    const payload = {
      title: title.trim(),
      batchTag: batchTag.trim(),
      durationLabel: durationLabel.trim() || null,
      deliveryMode,
      description,
      passingScorePct,
      requiredCompletionPct,
      pricePaise: Math.max(0, Math.round(priceInr * 100)),
    };

    onCourseUpdated?.(payload);

    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        onCourseUpdated?.({
          title: course.title,
          batchTag: course.batchTag,
          durationLabel: course.durationLabel ?? null,
          deliveryMode: course.deliveryMode,
          description: course.description,
          passingScorePct: course.passingScorePct,
          requiredCompletionPct: course.requiredCompletionPct,
          pricePaise: course.pricePaise ?? 0,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] shadow-sm rounded-3xl p-5 sm:p-8 max-w-3xl text-[#084036]">
      <h2 className="text-lg font-headline font-semibold text-[#084036] mb-1">Course Overview &amp; Governance</h2>
      <p className="text-xs text-[#4B5B56] mb-6">
        Configure batch nomenclature, progression criteria, and delivery format
      </p>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-[#084036]">Course Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Batch Tag</label>
            <input
              type="text"
              required
              value={batchTag}
              onChange={(e) => setBatchTag(e.target.value)}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Delivery Mode</label>
            <select
              value={deliveryMode}
              onChange={(e) => setDeliveryMode(e.target.value)}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            >
              <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
              <option value="RECORDED_AND_LIVE">Recorded + Live (Hybrid)</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-[#084036]">
              Program / Internship Duration (Optional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {["2 Months", "3 Months", "4 Months", "6 Months"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDurationLabel(preset)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition ${
                    durationLabel === preset
                      ? "bg-[#084036] text-white border-[#084036]"
                      : "bg-[#FAFBF8] text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            maxLength={60}
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            placeholder="e.g. 3 Months Internship or 8 Weeks"
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
          <span className="text-[10px] text-[#6D7D77]">
            Printed dynamically on course details, certificates, and verification pages.
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036]">Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E6E8E0]">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Cohort Fee (₹ INR)</label>
            <input
              type="number"
              min={0}
              max={500000}
              value={priceInr}
              onChange={(e) => setPriceInr(Math.max(0, parseInt(e.target.value) || 0))}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Passing Score (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={passingScorePct}
              onChange={(e) => setPassingScorePct(parseInt(e.target.value) || 70)}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Required Completion (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={requiredCompletionPct}
              onChange={(e) => setRequiredCompletionPct(parseInt(e.target.value) || 100)}
              className="mt-1.5 block w-full px-3.5 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E0]">
          {saved ? (
            <span className="inline-flex items-center text-xs font-semibold text-[#147A65]">
              <Check className="w-4 h-4 mr-1" /> Settings saved successfully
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
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
