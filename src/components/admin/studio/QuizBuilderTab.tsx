/**
 * @module src/components/admin/studio/QuizBuilderTab.tsx
 * @description Anti-cheat Final Assessment configurator and MCQ question bank editor in frosted glass design.
 */
"use client";

import { useEffect, useState } from "react";
import QuestionEditorCard from "./QuestionEditorCard";
import { Plus, Award, Save, CheckCircle2 } from "lucide-react";

interface QuizBuilderTabProps {
  courseId: string;
  initialQuiz?: {
    id: string;
    title: string;
    timeLimitMinutes: number;
    isEnabled: boolean;
    questions: any[];
  } | null;
  onRefresh: () => void;
}

export default function QuizBuilderTab({
  courseId,
  initialQuiz,
  onRefresh,
}: QuizBuilderTabProps) {
  const [title, setTitle] = useState(initialQuiz?.title || "Final Certification Exam");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(
    initialQuiz?.timeLimitMinutes || 20
  );
  const [isEnabled, setIsEnabled] = useState(initialQuiz?.isEnabled ?? true);
  const [questions, setQuestions] = useState<any[]>(initialQuiz?.questions || []);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);

  useEffect(() => {
    setQuestions(initialQuiz?.questions || []);
  }, [initialQuiz]);

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 1), 0);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/quiz`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, timeLimitMinutes, isEnabled }),
      });
      if (res.ok) {
        setSavedSettings(true);
        setTimeout(() => setSavedSettings(false), 2000);
      }
    } catch {
      // Request failed silently without noisy console dump
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddQuestion = async () => {
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/quiz/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "New question prompt — edit question text and options below",
          options: ["Option A", "Option B", "Option C", "Option D"],
          correctIndex: 0,
          points: 1,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.data?.question) {
        setQuestions((prev) => [...prev, data.data.question]);
        onRefresh();
      }
    } catch {
      // Handled gracefully when question creation fails
    }
  };

  return (
    <div className="space-y-6 max-w-4xl text-[#084036]">
      {/* Quiz Global Settings Card */}
      <div className="bg-white border border-[#E6E8E0] shadow-sm rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <Award className="w-5 h-5 text-[#147A65]" />
            <h2 className="text-base font-headline font-semibold text-[#084036]">Final Assessment Settings</h2>
          </div>
          <label className="flex items-center space-x-2 cursor-pointer text-xs font-semibold text-[#084036]">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#084036] rounded"
            />
            <span>Enable Assessment</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#084036]">Assessment Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 block w-full px-3.5 py-2 glass-input rounded-xl text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#084036]">Time Limit (Minutes)</label>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <input
                type="number"
                min={1}
                max={180}
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value) || 20)}
                className="w-24 px-3 py-2 glass-input rounded-xl text-xs font-medium"
              />
              <button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="btn-forest px-4 py-2 text-xs space-x-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Config</span>
              </button>
              {savedSettings && (
                <span className="text-[11px] text-[#147A65] font-semibold flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-0.5" /> Saved
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 pt-2 text-xs text-[#6D7D77]">
          <span>
            Total Questions: <strong className="text-[#084036]">{questions.length}</strong>
          </span>
          <span>•</span>
          <span>
            Total Points: <strong className="text-[#084036]">{totalPoints}</strong>
          </span>
        </div>
      </div>

      {/* Questions Bank */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm text-[#084036]">Multiple-Choice Questions Bank</h3>
          <button
            onClick={handleAddQuestion}
            className="btn-mint space-x-1.5 text-xs px-4 py-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add MCQ Question</span>
          </button>
        </div>

        {questions.length === 0 ? (
          <div className="text-center py-12 bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-6 text-xs text-[#4B5B56]">
            No questions added yet. Click &quot;Add MCQ Question&quot; to author examination problems.
          </div>
        ) : (
          questions.map((q) => (
            <QuestionEditorCard
              key={q.id}
              courseId={courseId}
              question={q}
              onDeleted={() => {
                setQuestions((prev) => prev.filter((item) => item.id !== q.id));
                onRefresh();
              }}
              onUpdated={onRefresh}
            />
          ))
        )}
      </div>
    </div>
  );
}
