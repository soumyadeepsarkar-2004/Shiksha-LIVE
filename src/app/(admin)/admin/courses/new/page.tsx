/**
 * @module src/app/(admin)/admin/courses/new/page.tsx
 * @description Course creation wizard with automatic N-module scaffolding in dark sapphire glass styling.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, ArrowRight } from "lucide-react";
import CourseCoverField from "@/components/admin/studio/CourseCoverField";

export default function NewCourseWizardPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [batchTag, setBatchTag] = useState("LAKSHYA 2026");
  const [durationLabel, setDurationLabel] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<"TEAMS_ONLY" | "RECORDED_AND_LIVE">("TEAMS_ONLY");
  const [description, setDescription] = useState("");
  const [moduleCount, setModuleCount] = useState(3);
  const [passingScorePct, setPassingScorePct] = useState(70);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(100);
  const [priceInr, setPriceInr] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          batchTag,
          durationLabel: durationLabel.trim() || null,
          thumbnailUrl: thumbnailUrl.trim() || null,
          deliveryMode,
          description,
          moduleCount,
          passingScorePct,
          requiredCompletionPct,
          pricePaise: Math.max(0, Math.round(priceInr * 100)),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to create course");
      }

      router.push(`/admin/courses/${data.data.course.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 w-full space-y-6 text-[#084036]">
      <div className="flex items-center space-x-3">
        <Link
          href="/admin"
          className="p-2 text-[#084036] bg-white hover:bg-[#F3F2E7] border border-[#E6E8E0] rounded-full transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-headline font-medium text-[#084036] tracking-tight">Course Creation Wizard</h1>
          <p className="text-xs text-[#4B5B56]">
            Scaffold a multi-module batch with Microsoft Teams integration or hybrid video curriculum
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#E6E8E0] rounded-3xl p-6 sm:p-8 shadow-sm">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
              Course Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Stack Systems Engineering — Cohort Alpha"
              className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
                Batch Tag / Identifier
              </label>
              <input
                type="text"
                required
                value={batchTag}
                onChange={(e) => setBatchTag(e.target.value)}
                placeholder="e.g. LAKSHYA 2026"
                className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
                Delivery Mode
              </label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as any)}
                className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-xl text-sm"
              >
                <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
                <option value="RECORDED_AND_LIVE">Recorded + Live (Cloudflare + Teams)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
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
              className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-xl text-sm"
            />
            <span className="text-[10px] text-[#6D7D77]">
              Displayed on the course catalog card and printed on student certificates when provided.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
              Course Overview &amp; Description
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe batch objectives, prerequisites, and live schedule format..."
              className="mt-1.5 block w-full px-4 py-2.5 glass-input rounded-xl text-sm"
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
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#E6E8E0]">
            <div>
              <label className="block text-xs font-semibold text-[#084036]">Initial Modules</label>
              <input
                type="number"
                min={1}
                max={15}
                value={moduleCount}
                onChange={(e) => setModuleCount(parseInt(e.target.value) || 1)}
                className="mt-1 block w-full px-3.5 py-2 glass-input rounded-xl text-sm"
              />
              <span className="text-[10px] text-[#6D7D77]">Auto-scaffolded</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036]">Cohort Fee (₹ INR)</label>
              <input
                type="number"
                min={0}
                max={500000}
                value={priceInr}
                onChange={(e) => setPriceInr(Math.max(0, parseInt(e.target.value) || 0))}
                className="mt-1 block w-full px-3.5 py-2 glass-input rounded-xl text-sm"
              />
              <span className="text-[10px] text-[#6D7D77]">0 = Free Open Cohort</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036]">Passing Score (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={passingScorePct}
                onChange={(e) => setPassingScorePct(parseInt(e.target.value) || 70)}
                className="mt-1 block w-full px-3.5 py-2 glass-input rounded-xl text-sm"
              />
              <span className="text-[10px] text-[#6D7D77]">Exam requirement</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#084036]">
                Required Completion (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={requiredCompletionPct}
                onChange={(e) => setRequiredCompletionPct(parseInt(e.target.value) || 100)}
                className="mt-1 block w-full px-3.5 py-2 glass-input rounded-xl text-sm"
              />
              <span className="text-[10px] text-[#6D7D77]">Unlocks Final Test</span>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Link
              href="/admin"
              className="btn-outline-forest px-5 py-2.5 text-xs"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="btn-forest space-x-2 text-xs px-6 py-2.5 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Course...</span>
                </>
              ) : (
                <>
                  <span>Create Course &amp; Open Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
