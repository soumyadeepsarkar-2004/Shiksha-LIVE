/**
 * @module src/app/(admin)/admin/courses/new/page.tsx
 * @description Course creation wizard with automatic N-module scaffolding.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Sparkles, Loader2, ArrowRight } from "lucide-react";

export default function NewCourseWizardPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [batchTag, setBatchTag] = useState("LAKSHYA 2026");
  const [deliveryMode, setDeliveryMode] = useState<"TEAMS_ONLY" | "RECORDED_AND_LIVE">("TEAMS_ONLY");
  const [description, setDescription] = useState("");
  const [moduleCount, setModuleCount] = useState(3);
  const [passingScorePct, setPassingScorePct] = useState(70);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(100);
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
          className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Course Creation Wizard</h1>
          <p className="text-xs text-slate-500">
            Scaffold a multi-module batch with Microsoft Teams integration or hybrid video curriculum
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Course Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. JEE Advanced Physics — Rotational Mechanics & Gravitation"
              className="mt-1.5 block w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Batch Tag / Identifier
              </label>
              <input
                type="text"
                required
                value={batchTag}
                onChange={(e) => setBatchTag(e.target.value)}
                placeholder="e.g. LAKSHYA 2026"
                className="mt-1.5 block w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Delivery Mode
              </label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as any)}
                className="mt-1.5 block w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
              >
                <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
                <option value="RECORDED_AND_LIVE">Recorded + Live (Cloudflare + Teams)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Course Overview & Description
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe batch objectives, prerequisites, and live schedule format..."
              className="mt-1.5 block w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700">Initial Modules</label>
              <input
                type="number"
                min={1}
                max={15}
                value={moduleCount}
                onChange={(e) => setModuleCount(parseInt(e.target.value) || 1)}
                className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
              />
              <span className="text-[10px] text-slate-400">Auto-scaffolded</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Passing Score (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={passingScorePct}
                onChange={(e) => setPassingScorePct(parseInt(e.target.value) || 70)}
                className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
              />
              <span className="text-[10px] text-slate-400">Exam requirement</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Required Completion (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={requiredCompletionPct}
                onChange={(e) => setRequiredCompletionPct(parseInt(e.target.value) || 100)}
                className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
              />
              <span className="text-[10px] text-slate-400">Unlocks Final Test</span>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Link
              href="/admin"
              className="px-5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Course...</span>
                </>
              ) : (
                <>
                  <span>Create Course & Open Studio</span>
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
