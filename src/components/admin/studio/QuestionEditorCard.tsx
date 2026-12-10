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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setErrorMsg(null);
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
      } else {
        const json = await res.json().catch(() => null);
        setErrorMsg(json?.error?.message || "Unable to save question.");
      }
    } catch {
      setErrorMsg("Network error while saving question.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this question?")) return;
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/quiz/questions/${question.id}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setErrorMsg(json?.error?.message || "Unable to delete question.");
        return;
      }
      onDeleted();
    } catch {
      setErrorMsg("Network error while deleting question.");
    }
  };

  return (
    <div className="bg-white border border-[#E6E8E0] rounded-3xl p-5 space-y-4 shadow-sm text-[#084036]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
          Question {question.orderIndex + 1}
        </span>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 text-xs text-[#4B5B56]">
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
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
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
        className="w-full px-3.5 py-2 glass-input rounded-xl text-xs font-medium"
      />

      {/* 4 Options with Radio Selector for Correct Answer */}
      <div className="space-y-2">
        <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider block">
          Options (Select the correct answer key):
        </span>
        {options.map((opt, optIdx) => (
          <div key={optIdx} className="flex items-center space-x-2">
            <input
              type="radio"
              name={`correct-${question.id}`}
              checked={correctIndex === optIdx}
              onChange={() => setCorrectIndex(optIdx)}
              className="w-4 h-4 accent-[#084036] cursor-pointer shrink-0"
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
                  ? "border-[#147A65] bg-[#E7FCEB] font-semibold text-[#084036]"
                  : "glass-input"
              }`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#E6E8E0]">
        {errorMsg ? (
          <span className="text-[11px] font-medium text-red-700">{errorMsg}</span>
        ) : saved ? (
          <span className="inline-flex items-center text-[11px] font-semibold text-[#147A65]">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Saved
          </span>
        ) : (
          <span />
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-forest space-x-1.5 px-4 py-1.5 text-xs"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saving ? "Saving..." : "Save Question"}</span>
        </button>
      </div>
    </div>
  );
}
