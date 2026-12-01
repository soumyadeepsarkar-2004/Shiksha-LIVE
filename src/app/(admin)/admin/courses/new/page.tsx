/**
 * @module src/app/(admin)/admin/courses/new/page.tsx
 * @description Course creation wizard with automatic N-module scaffolding in dark sapphire glass styling.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, ArrowRight } from "lucide-react";

export default function NewCourseWizardPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [batchTag, setBatchTag] = useState("LAKSHYA 2026");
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
    <div className="max-w-3xl mx-auto py-8 px-4 w-full space-y-6">
      <div className="flex items-center space-x-3">
        <Link
          href="/admin"
          className="p-2 text-slate-300 hover:text-white bg-white/[0.04] border border-white/10 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Course Creation Wizard</h1>
          <p className="text-xs text-slate-400">
            Scaffold a multi-module batch with Microsoft Teams integration or hybrid video curriculum
          </p>
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-xl">
        {error && (
          <div className="mb-6 p-4 bg-red-500/15 border border-red-400/30 rounded-2xl text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Course Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. JEE Advanced Physics — Rotational Mechanics & Gravitation"
              className="mt-1.5 block w-full px-4 py-2.5 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Batch Tag / Identifier
              </label>
              <input
                type="text"
                required
                value={batchTag}
                onChange={(e) => setBatchTag(e.target.value)}
                placeholder="e.g. LAKSHYA 2026"
                className="mt-1.5 block w-full px-4 py-2.5 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Delivery Mode
              </label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as any)}
                className="mt-1.5 block w-full px-4 py-2.5 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
              >
                <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
                <option value="RECORDED_AND_LIVE">Recorded + Live (Cloudflare + Teams)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Course Overview &amp; Description
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe batch objectives, prerequisites, and live schedule format..."
              className="mt-1.5 block w-full px-4 py-2.5 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/10">
            <div>
              <label className="block text-xs font-bold text-slate-300">Initial Modules</label>
              <input
                type="number"
                min={1}
                max={15}
                value={moduleCount}
                onChange={(e) => setModuleCount(parseInt(e.target.value) || 1)}
                className="mt-1 block w-full px-3.5 py-2 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white text-sm"
              />
              <span className="text-[10px] text-slate-400">Auto-scaffolded</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300">Cohort Fee (₹ INR)</label>
              <input
                type="number"
                min={0}
                max={500000}
                value={priceInr}
                onChange={(e) => setPriceInr(Math.max(0, parseInt(e.target.value) || 0))}
                className="mt-1 block w-full px-3.5 py-2 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white text-sm"
              />
              <span className="text-[10px] text-slate-400">0 = Free Open Cohort</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300">Passing Score (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={passingScorePct}
                onChange={(e) => setPassingScorePct(parseInt(e.target.value) || 70)}
                className="mt-1 block w-full px-3.5 py-2 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white text-sm"
              />
              <span className="text-[10px] text-slate-400">Exam requirement</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300">
                Required Completion (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={requiredCompletionPct}
                onChange={(e) => setRequiredCompletionPct(parseInt(e.target.value) || 100)}
                className="mt-1 block w-full px-3.5 py-2 bg-[#050B1E]/80 border border-white/15 rounded-xl text-white text-sm"
              />
              <span className="text-[10px] text-slate-400">Unlocks Final Test</span>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Link
              href="/admin"
              className="px-5 py-2.5 border border-white/15 bg-white/[0.04] hover:bg-white/10 rounded-xl text-xs font-bold text-slate-200 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition disabled:opacity-50"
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
