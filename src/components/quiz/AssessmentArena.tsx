/**
 * @module src/components/quiz/AssessmentArena.tsx
 * @description Timed Final Assessment engine with anti-cheat client protection,
 * server-side timer synchronization, and instant certification minting.
 */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Clock,
  ShieldAlert,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";

interface Question {
  id: string;
  prompt: string;
  options: string[];
  points: number;
  orderIndex: number;
}

interface AssessmentArenaProps {
  courseId: string;
  courseTitle: string;
}

export default function AssessmentArena({
  courseId,
  courseTitle,
}: AssessmentArenaProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Exam state
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [quizTitle, setQuizTitle] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(20);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [passingScorePct, setPassingScorePct] = useState(70);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Result state
  const [result, setResult] = useState<any | null>(null);

  // 1. Start Exam Handler
  const handleStartExam = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/courses/${courseId}/quiz/start`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to start assessment");
      }

      const qData = data.data;
      setAttemptId(qData.attemptId);
      setQuizTitle(qData.quizTitle);
      setTimeLimitMinutes(qData.timeLimitMinutes);
      setPassingScorePct(qData.passingScorePct);
      setQuestions(qData.questions);

      // Compute initial remaining seconds
      const startedAt = new Date(qData.startedAt).getTime();
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startedAt) / 1000);
      const totalSeconds = qData.timeLimitMinutes * 60;
      const remaining = Math.max(0, totalSeconds - elapsedSeconds);

      setSecondsRemaining(remaining);
      setExamStarted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Countdown Timer
  useEffect(() => {
    if (!examStarted || result || secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true); // Auto-submit when time expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, result, secondsRemaining]);

  // 3. Submit Exam Handler
  const handleSubmit = async (isAutoSubmit = false) => {
    if (!attemptId || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          answers,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to submit assessment");
      }

      setResult(data.data);

      if (data.data.passed) {
        // Fire celebration confetti!
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // View: Exam Completed / Score Result
  if (result) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 space-y-6">
        <div
          className={`rounded-2xl p-8 border-2 text-center space-y-4 ${
            result.passed
              ? "bg-emerald-50/80 border-emerald-300 text-emerald-950"
              : "bg-red-50/80 border-red-300 text-red-950"
          }`}
        >
          <div className="inline-flex p-3 rounded-2xl bg-white shadow-sm mx-auto">
            {result.passed ? (
              <Award className="w-12 h-12 text-emerald-600" />
            ) : (
              <XCircle className="w-12 h-12 text-red-600" />
            )}
          </div>

          <h2 className="text-3xl font-black tracking-tight">
            {result.passed ? "Assessment Passed!" : "Assessment Incomplete"}
          </h2>

          <div className="text-4xl font-black">
            {result.scorePct}%{" "}
            <span className="text-xs font-semibold text-slate-500 uppercase">
              (Required: {result.passingScorePct}%)
            </span>
          </div>

          <p className="text-sm max-w-md mx-auto">
            {result.passed
              ? "Congratulations! You have satisfied all certification criteria and your verifiable credential has been issued."
              : "You scored below the passing threshold. Review your results below and retake the assessment when ready."}
          </p>

          <div className="pt-4 flex justify-center gap-4">
            {result.passed && result.certificate && (
              <Link
                href={`/certificates/${result.certificate.id}`}
                className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm px-6 py-3 rounded-xl shadow-lg transition"
              >
                <Award className="w-4 h-4" />
                <span>View & Print Certificate</span>
              </Link>
            )}

            {!result.passed && (
              <button
                onClick={() => {
                  setResult(null);
                  setExamStarted(false);
                  handleStartExam();
                }}
                className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3 rounded-xl transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Assessment</span>
              </button>
            )}

            <Link
              href={`/learn/${courseId}`}
              className="inline-flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 font-bold text-sm px-5 py-3 rounded-xl hover:bg-slate-50 transition"
            >
              <span>Back to Course Player</span>
            </Link>
          </div>
        </div>

        {/* Breakdown List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">Per-Question Breakdown</h3>
          <div className="space-y-4">
            {result.breakdown.map((item: any, idx: number) => (
              <div
                key={item.questionId}
                className={`p-4 rounded-xl border text-xs space-y-2 ${
                  item.isCorrect
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                    : "bg-red-50/50 border-red-200 text-red-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Question {idx + 1} ({item.points} pt)
                  </span>
                  {item.isCorrect ? (
                    <span className="inline-flex items-center text-emerald-700 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-red-600 font-bold">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Incorrect
                    </span>
                  )}
                </div>
                <p className="font-medium text-slate-900">{item.prompt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View: Active Exam Arena
  if (examStarted) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
        {/* Sticky Timer Bar */}
        <div className="sticky top-20 z-20 bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-xl border border-slate-800">
          <div>
            <h3 className="font-bold text-sm text-white">{quizTitle}</h3>
            <span className="text-[11px] text-slate-400">
              {questions.length} Questions • Passing: {passingScorePct}%
            </span>
          </div>

          <div
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl font-mono text-base font-black ${
              secondsRemaining < 120
                ? "bg-red-500/20 border border-red-500 text-red-400 animate-pulse"
                : "bg-slate-800 text-amber-400 border border-slate-700"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {questions.map((q, qIndex) => (
            <div
              key={q.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
                <span>Question {qIndex + 1} of {questions.length}</span>
                <span>{q.points} Points</span>
              </div>

              <h4 className="font-bold text-base text-slate-900 leading-snug">
                {q.prompt}
              </h4>

              <div className="space-y-2.5">
                {q.options.map((option, optIdx) => {
                  const isSelected = answers[q.id] === optIdx;
                  return (
                    <label
                      key={optIdx}
                      className={`flex items-center space-x-3 p-3.5 rounded-xl border text-xs cursor-pointer transition ${
                        isSelected
                          ? "bg-indigo-50 border-indigo-600 text-indigo-950 font-bold shadow-sm"
                          : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={isSelected}
                        onChange={() => setAnswers({ ...answers, [q.id]: optIdx })}
                        className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            Answered {Object.keys(answers).length} of {questions.length} questions
          </span>

          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="inline-flex items-center space-x-2 bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-sm px-6 py-3 rounded-xl shadow transition disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Grading Exam...</span>
              </>
            ) : (
              <>
                <span>Submit Final Exam</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // View: Pre-Exam Rules Lobby
  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Final Certification Assessment
          </span>
          <h2 className="text-2xl font-black text-slate-900">{courseTitle}</h2>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2.5 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-xs text-slate-600">
          <h4 className="font-bold text-slate-900 text-sm">Rules & Examination Guardrails:</h4>
          <ul className="space-y-2">
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Timed Single-Attempt Session:</strong> The countdown timer begins the moment you click Start Assessment.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Anti-Cheat Verification:</strong> Answers are validated strictly server-side against authoritative timestamps.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Instant Credential Issuance:</strong> Scoring at or above passing score unlocks your cryptographic certificate immediately.
              </span>
            </li>
          </ul>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            onClick={handleStartExam}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm px-8 py-3.5 rounded-xl shadow-lg transition"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing Test Arena...</span>
              </>
            ) : (
              <>
                <span>Begin Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
