/**
 * @module src/components/admin/studio/QuizBuilderTab.tsx
 * @description Anti-cheat Final Assessment configurator and MCQ question bank editor.
 */
"use client";

import { useState } from "react";
import QuestionEditorCard from "./QuestionEditorCard";
import { Plus, Award, Save, CheckCircle2, Clock } from "lucide-react";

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
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);

  const questions = initialQuiz?.questions || [];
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
    } catch (err) {
      console.error(err);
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
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Quiz Global Settings Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">Final Assessment Settings</h2>
          </div>
          <label className="flex items-center space-x-2 cursor-pointer text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <span>Enable Assessment</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Assessment Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Time Limit (Minutes)</label>
            <div className="flex items-center space-x-2 mt-1">
              <input
                type="number"
                min={1}
                max={180}
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value) || 20)}
                className="w-24 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
              />
              <button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="px-3.5 py-2 bg-indigo-950 hover:bg-indigo-900 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Config</span>
              </button>
              {savedSettings && (
                <span className="text-[11px] text-emerald-600 font-bold flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-0.5" /> Saved
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 pt-2 text-xs text-slate-500">
          <span>Total Questions: <strong>{questions.length}</strong></span>
          <span>•</span>
          <span>Total Points: <strong>{totalPoints}</strong></span>
        </div>
      </div>

      {/* Questions Bank */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-800">Multiple-Choice Questions Bank</h3>
          <button
            onClick={handleAddQuestion}
            className="inline-flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl shadow transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add MCQ Question</span>
          </button>
        </div>

        {questions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-400">
            No questions added yet. Click &quot;Add MCQ Question&quot; to author examination problems.
          </div>
        ) : (
          questions.map((q) => (
            <QuestionEditorCard
              key={q.id}
              courseId={courseId}
              question={q}
              onDeleted={onRefresh}
              onUpdated={onRefresh}
            />
          ))
        )}
      </div>
    </div>
  );
}
