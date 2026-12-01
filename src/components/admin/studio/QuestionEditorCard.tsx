/**
 * @module src/components/admin/studio/QuestionEditorCard.tsx
 * @description Self-contained frosted glass 4-option MCQ editor with correct answer selector and points.
 */
"use client";

import { useState } from "react";
import { Trash2, Save, CheckCircle2, Loader2 } from "lucide-react";

interface QuestionEditorCardProps {
  courseId: string;
  question: {
    id: string;
    prompt: string;
    options: any;
    correctIndex: number;
    points: number;
    orderIndex: number;
  };
  onDeleted: () => void;
  onUpdated: () => void;
}

export default function QuestionEditorCard({
  courseId,
  question,
  onDeleted,
  onUpdated,
}: QuestionEditorCardProps) {
  let initialOpts = ["Option A", "Option B", "Option C", "Option D"];
  try {
    initialOpts =
      typeof question.options === "string"
        ? JSON.parse(question.options)
        : question.options;
  } catch {}

  const [prompt, setPrompt] = useState(question.prompt);
  const [options, setOptions] = useState<string[]>(initialOpts);
  const [correctIndex, setCorrectIndex] = useState(question.correctIndex);
  const [points, setPoints] = useState(question.points);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/quiz/questions/${question.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, options, correctIndex, points }),
        }
      );
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        onUpdated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this question?")) return;
    try {
      await fetch(
        `/api/admin/courses/${courseId}/quiz/questions/${question.id}`,
        { method: "DELETE" }
      );
      onDeleted();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="glass-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
          Question {question.orderIndex + 1}
        </span>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 text-xs text-slate-300">
            <span>Points:</span>
            <input
              type="number"
              min={1}
              value={points}
              onChange={(e) => setPoints(parseInt(e.target.value) || 1)}
              className="w-12 px-1.5 py-0.5 glass-input rounded-lg text-center text-xs"
            />
          </div>
          <button
            onClick={handleDelete}
            className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/15 rounded-lg"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Enter question prompt..."
        className="w-full px-3.5 py-2 glass-input rounded-xl text-xs font-semibold"
      />

      {/* 4 Options with Radio Selector for Correct Answer */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Options (Select the correct answer key):
        </span>
        {options.map((opt, optIdx) => (
          <div key={optIdx} className="flex items-center space-x-2">
            <input
              type="radio"
              name={`correct-${question.id}`}
              checked={correctIndex === optIdx}
              onChange={() => setCorrectIndex(optIdx)}
              className="w-4 h-4 accent-emerald-400 cursor-pointer shrink-0"
              title="Mark as correct answer"
            />
            <input
              type="text"
              value={opt}
              onChange={(e) => {
                const next = [...options];
                next[optIdx] = e.target.value;
                setOptions(next);
              }}
              className={`flex-1 px-3 py-2 border rounded-xl text-xs transition ${
                correctIndex === optIdx
                  ? "border-emerald-400/50 bg-emerald-500/15 font-semibold text-emerald-200"
                  : "glass-input"
              }`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/10">
        {saved ? (
          <span className="inline-flex items-center text-[11px] font-bold text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Saved
          </span>
        ) : (
          <span />
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white rounded-xl text-xs font-bold transition shadow-md"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saving ? "Saving..." : "Save Question"}</span>
        </button>
      </div>
    </div>
  );
}
