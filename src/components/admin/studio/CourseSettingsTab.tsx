/**
 * @module src/components/admin/studio/CourseSettingsTab.tsx
 * @description Course metadata, passing threshold, and delivery mode editor in frosted glass design.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, Check, ShieldCheck, Trash2 } from "lucide-react";
import CourseCoverField from "./CourseCoverField";

interface CourseSettingsTabProps {
  course: {
    id: string;
    title: string;
    batchTag: string;
    durationLabel?: string | null;
    thumbnailUrl?: string | null;
    deliveryMode: string;
    description: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    minVideoWatchPct?: number | null;
    pricePaise?: number;
    modules?: Array<{
      lessons?: Array<{
        streamVideoUid?: string | null;
      }>;
    }>;
  };
  onCourseUpdated?: (patch: {
    title: string;
    batchTag: string;
    durationLabel: string | null;
    thumbnailUrl: string | null;
    deliveryMode: string;
    description: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    minVideoWatchPct: number | null;
    pricePaise: number;
  }) => void;
}

export default function CourseSettingsTab({ course, onCourseUpdated }: CourseSettingsTabProps) {
  const router = useRouter();
  const [title, setTitle] = useState(course.title);
  const [batchTag, setBatchTag] = useState(course.batchTag);
  const [durationLabel, setDurationLabel] = useState(course.durationLabel || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(course.thumbnailUrl || "");
  const [deliveryMode, setDeliveryMode] = useState(course.deliveryMode);
  const [description, setDescription] = useState(course.description);
  const [passingScorePct, setPassingScorePct] = useState(course.passingScorePct);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(course.requiredCompletionPct);
  const [watchGateEnabled, setWatchGateEnabled] = useState(
    course.minVideoWatchPct !== null && course.minVideoWatchPct !== undefined
  );
  const [minVideoWatchPct, setMinVideoWatchPct] = useState(course.minVideoWatchPct ?? 75);
  const [priceInr, setPriceInr] = useState(Math.round((course.pricePaise ?? 0) / 100));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const youtubeVideoUrls =
    course.modules?.flatMap((m) => (m.lessons || []).map((l) => l.streamVideoUid)) || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setErrorMsg(null);

    const payload = {
      title: title.trim(),
      batchTag: batchTag.trim(),
      durationLabel: durationLabel.trim() || null,
      thumbnailUrl: thumbnailUrl.trim() || null,
      deliveryMode,
      description,
      passingScorePct,
      requiredCompletionPct,
      minVideoWatchPct: watchGateEnabled
        ? Math.min(Math.max(Math.round(minVideoWatchPct) || 75, 1), 100)
        : null,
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
        setErrorMsg(data?.error?.message || "Could not save course settings.");
        onCourseUpdated?.({
          title: course.title,
          batchTag: course.batchTag,
          durationLabel: course.durationLabel ?? null,
          thumbnailUrl: course.thumbnailUrl ?? null,
          deliveryMode: course.deliveryMode,
          description: course.description,
          passingScorePct: course.passingScorePct,
          requiredCompletionPct: course.requiredCompletionPct,
          minVideoWatchPct: course.minVideoWatchPct ?? null,
          pricePaise: course.pricePaise ?? 0,
        });
      }
    } catch {
      setErrorMsg("Network error while saving course settings.");
      onCourseUpdated?.({
        title: course.title,
        batchTag: course.batchTag,
        durationLabel: course.durationLabel ?? null,
        thumbnailUrl: course.thumbnailUrl ?? null,
        deliveryMode: course.deliveryMode,
        description: course.description,
        passingScorePct: course.passingScorePct,
        requiredCompletionPct: course.requiredCompletionPct,
        minVideoWatchPct: course.minVideoWatchPct ?? null,
        pricePaise: course.pricePaise ?? 0,
      });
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

        <CourseCoverField
          value={thumbnailUrl}
          onChange={setThumbnailUrl}
          title={title}
          batchTag={batchTag}
          description={description}
          durationLabel={durationLabel}
          deliveryMode={deliveryMode}
          pricePaise={Math.max(0, Math.round(priceInr * 100))}
          youtubeVideoUrls={youtubeVideoUrls}
        />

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

        {/* Admin Video Watch-Time Gate Control */}
        <div className="rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#084036]">
                <ShieldCheck className="w-4 h-4 text-[#147A65]" />
                <span>Video Watch-Time Gate for &ldquo;Mark as Read / Complete&rdquo;</span>
              </div>
              <p className="text-[11px] text-[#4B5B56] leading-relaxed">
                Require learners to watch a flexible minimum percentage (1%–100%) of video lectures before unlocking completion. Toggle off anytime to remove.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setWatchGateEnabled((prev) => !prev)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition shrink-0 ${
                watchGateEnabled
                  ? "bg-[#084036] text-[#8EF3B8] border-[#084036]"
                  : "bg-white text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
              }`}
            >
              {watchGateEnabled ? `Active: ${minVideoWatchPct}% Min` : "Gate Removed (Unrestricted)"}
            </button>
          </div>

          {watchGateEnabled && (
            <div className="space-y-3 pt-2 border-t border-[#E6E8E0]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Light (25%)", val: 25 },
                    { label: "Half (50%)", val: 50 },
                    { label: "Standard (75%)", val: 75 },
                    { label: "Strict (90%)", val: 90 },
                    { label: "Full (100%)", val: 100 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setMinVideoWatchPct(preset.val)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                        minVideoWatchPct === preset.val
                          ? "bg-[#084036] text-white border-[#084036]"
                          : "bg-white text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="min-watch-pct" className="text-[11px] font-semibold text-[#084036]">
                    Exact %:
                  </label>
                  <input
                    id="min-watch-pct"
                    type="number"
                    min={1}
                    max={100}
                    value={minVideoWatchPct}
                    onChange={(e) =>
                      setMinVideoWatchPct(
                        Math.min(Math.max(parseInt(e.target.value, 10) || 1, 1), 100)
                      )
                    }
                    className="w-20 px-2.5 py-1 glass-input rounded-lg text-xs font-semibold text-center"
                  />
                </div>
              </div>

              <input
                type="range"
                min={1}
                max={100}
                value={minVideoWatchPct}
                onChange={(e) => setMinVideoWatchPct(parseInt(e.target.value, 10) || 75)}
                aria-label="Minimum required video watch percentage"
                className="w-full accent-[#084036] cursor-pointer"
              />
            </div>
          )}
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E0]">
          {errorMsg ? (
            <span className="text-xs font-medium text-red-700">{errorMsg}</span>
          ) : saved ? (
            <span className="inline-flex items-center text-xs font-semibold text-[#147A65]">
              <Check className="w-4 h-4 mr-1" /> Settings saved successfully
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving || deleting}
            className="btn-forest space-x-2 text-xs px-5 py-2.5"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </form>

      <div className="mt-8 pt-6 border-t border-[#E6E8E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold text-red-700">Danger Zone: Delete Course</h3>
          <p className="text-[11px] text-[#6D7D77]">
            Permanently removes this course, curriculum modules, and exam configuration.
          </p>
        </div>
        <button
          type="button"
          disabled={deleting || saving}
          onClick={async () => {
            if (!confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
            setDeleting(true);
            setErrorMsg(null);
            try {
              const res = await fetch(`/api/admin/courses/${course.id}`, { method: "DELETE" });
              if (!res.ok) {
                const json = await res.json().catch(() => null);
                setErrorMsg(json?.error?.message || "Failed to delete course.");
                return;
              }
              router.push("/admin");
              router.refresh();
            } catch {
              setErrorMsg("Network error while deleting course.");
            } finally {
              setDeleting(false);
            }
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition disabled:opacity-50"
        >
          {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          <span>Delete Course</span>
        </button>
      </div>
    </div>
  );
}
