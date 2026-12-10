/**
 * @module src/components/admin/studio/AdminAiSuggestDrawer.tsx
 * @description Suggestive-only Admin Course Architect panel reading the entire live course
 * context (metadata, modules, lessons, quiz, Teams schedule) without auto-modifying fields.
 */
"use client";

import { useState } from "react";
import type { AdminSuggestFocus } from "@/lib/gemini-copilot";
import {
  Sparkles,
  X,
  Send,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
} from "lucide-react";

interface AdminAiSuggestDrawerProps {
  courseId: string;
  courseTitle: string;
  activeTab: "settings" | "teams" | "curriculum" | "quiz" | "broadcast";
  modulesCount: number;
  lessonsCount: number;
  quizQuestionsCount: number;
}

const PRESET_PROMPTS: Array<{
  label: string;
  focus: AdminSuggestFocus;
  prompt: string;
}> = [
  {
    label: "Audit Syllabus Gaps",
    focus: "curriculum",
    prompt: "Review all modules and lessons in this course and suggest missing topics or pacing improvements.",
  },
  {
    label: "Draft 3 Sample MCQs",
    focus: "quiz",
    prompt: "Suggest 3 non-duplicate multiple-choice quiz questions with options and correct answers based on our modules.",
  },
  {
    label: "Suggest Next Lesson",
    focus: "curriculum",
    prompt: "Propose the next 2 logical lessons and short descriptions tailored to this syllabus.",
  },
  {
    label: "Review Governance & Watch Gate",
    focus: "governance",
    prompt: "Evaluate our passing score, required completion, duration badge, and video watch-time threshold.",
  },
];

export default function AdminAiSuggestDrawer({
  courseId,
  courseTitle,
  activeTab,
  modulesCount,
  lessonsCount,
  quizQuestionsCount,
}: AdminAiSuggestDrawerProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [history, setHistory] = useState<
    Array<{ prompt: string; suggestion: string; mode: string }>
  >([]);

  const defaultFocus: AdminSuggestFocus =
    activeTab === "quiz"
      ? "quiz"
      : activeTab === "settings"
      ? "governance"
      : activeTab === "curriculum"
      ? "curriculum"
      : "general";

  const requestSuggestion = async (text: string, focusArea: AdminSuggestFocus) => {
    const clean = text.trim();
    if (clean.length < 3 || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/ai-suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusArea, prompt: clean }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to fetch suggestions");
      }
      setHistory((prev) => [
        {
          prompt: clean,
          suggestion: json.data.suggestion,
          mode: json.data.mode,
        },
        ...prev,
      ]);
      setPrompt("");
    } catch (err: any) {
      setError(err?.message || "Suggestion request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#084036] hover:bg-[#052E27] text-[#8EF3B8] text-[11px] sm:text-xs font-semibold shadow-sm transition shrink-0 whitespace-nowrap"
      >
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">AI Course Suggestions</span>
        <span className="sm:hidden">AI Ideas</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#084036]/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-white border-l border-[#E6E8E0] h-full shadow-2xl flex flex-col text-[#084036]">
            {/* Header */}
            <div className="px-5 py-4 bg-[#FAFBF8] border-b border-[#E6E8E0] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Suggestive Only • Never Overwrites Your Fields</span>
                </div>
                <h3 className="font-headline font-semibold text-base text-[#084036] truncate mt-0.5">
                  AI Architect: {courseTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI suggestion panel"
                className="p-2 rounded-full hover:bg-[#F3F2E7] text-[#4B5B56] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Full-Course Context Strip */}
            <div className="px-5 py-2.5 bg-[#F3F2E7] border-b border-[#E6E8E0] flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#084036]">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0]">
                {modulesCount} Modules
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0]">
                {lessonsCount} Lessons
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0]">
                {quizQuestionsCount} Quiz MCQs
              </span>
              <span className="text-[#6D7D77]">Live Context Synced</span>
            </div>

            {/* Quick Presets */}
            <div className="px-5 py-3 border-b border-[#E6E8E0] flex flex-wrap gap-1.5">
              {PRESET_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={loading}
                  onClick={() => requestSuggestion(item.prompt, item.focus)}
                  className="px-3 py-1 rounded-full bg-[#FAFBF8] hover:bg-[#E7FCEB] border border-[#E6E8E0] hover:border-[#8EF3B8] text-[11px] font-semibold text-[#084036] transition disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Suggestions Stream */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              {loading && (
                <div className="p-4 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] flex items-center gap-2.5 text-xs text-[#084036]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#147A65]" />
                  <span>Analyzing full syllabus, quiz bank, and settings...</span>
                </div>
              )}

              {history.length === 0 && !loading ? (
                <div className="p-6 rounded-2xl bg-[#FAFBF8] border border-dashed border-[#D7DDD7] text-center space-y-2">
                  <Sparkles className="w-7 h-7 text-[#147A65] mx-auto" />
                  <p className="text-xs font-semibold text-[#084036]">
                    Ask for ideas tailored to this entire course
                  </p>
                  <p className="text-[11px] text-[#4B5B56] leading-relaxed">
                    All suggestions appear here for your review and manual copy—nothing auto-fills your forms or modifies saved data without you.
                  </p>
                </div>
              ) : (
                history.map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E6E8E0] bg-white shadow-sm overflow-hidden"
                  >
                    <div className="px-4 py-2 bg-[#F3F2E7] border-b border-[#E6E8E0] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#084036] truncate">
                        {entry.prompt}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry.suggestion, idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0] text-[10px] font-semibold text-[#084036] hover:bg-[#E7FCEB] transition shrink-0"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-[#147A65]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-4 text-xs text-[#27443D] whitespace-pre-wrap leading-relaxed">
                      {entry.suggestion}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void requestSuggestion(prompt, defaultFocus);
              }}
              className="p-4 bg-[#FAFBF8] border-t border-[#E6E8E0] flex gap-2"
            >
              <input
                type="text"
                maxLength={400}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask for lesson ideas, MCQ drafts, or structure checks..."
                className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs"
              />
              <button
                type="submit"
                disabled={loading || prompt.trim().length < 3}
                className="btn-forest px-4 py-2 text-xs gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Suggest</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
