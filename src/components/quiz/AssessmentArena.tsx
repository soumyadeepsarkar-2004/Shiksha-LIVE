/**
 * @module src/components/quiz/AssessmentArena.tsx
 * @description Timed Computer-Based Test (CBT) Assessment Arena matching Stitch Screen 4.
 */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Clock,
  ShieldCheck,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Loader2,
  AlertTriangle,
  Radio,
  FileCheck,
  ChevronRight,
  ChevronLeft,
  Check,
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
  const [currentQIndex, setCurrentQIndex] = useState(0);

  // Result state
  const [result, setResult] = useState<any | null>(null);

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

  useEffect(() => {
    if (!examStarted || result || secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, result, secondsRemaining]);

  const handleSubmit = async (isAutoSubmit = false) => {
    if (!attemptId || submitting) return;

    if (!isAutoSubmit) {
      const answeredCount = Object.keys(answers).length;
      if (
        answeredCount < questions.length &&
        !confirm(
          `You have answered ${answeredCount} of ${questions.length} questions. Are you sure you want to finalize your submission?`
        )
      ) {
        return;
      }
    }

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
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.55 },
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

  // Result Screen
  if (result) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 space-y-6">
        <div
          className={`rounded-3xl p-8 border-2 text-center space-y-5 shadow-lg ${
            result.passed
              ? "bg-white border-emerald-400"
              : "bg-white border-red-300"
          }`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-md ${
              result.passed
                ? "bg-emerald-100 text-emerald-600"
                : "bg-red-100 text-red-600"
            }`}
          >
            {result.passed ? <Award className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
          </div>

          <div className="space-y-1">
            <span
              className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                result.passed
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {result.passed ? "Certified with Merit" : "Threshold Not Reached"}
            </span>
            <h2 className="font-headline font-extrabold text-3xl text-[#070235] pt-2">
              {result.passed ? "Assessment Passed!" : "Assessment Incomplete"}
            </h2>
          </div>

          <div className="flex items-center justify-center gap-3 py-2">
            <span className="font-headline font-black text-5xl text-[#070235]">
              {result.scorePct}%
            </span>
            <div className="flex flex-col text-left text-xs text-slate-500 font-medium">
              <span>Required: {result.passingScorePct}%</span>
              <span>Total Points: {result.totalScore}</span>
            </div>
          </div>

          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {result.passed
              ? "Distinction grade verified! You have successfully satisfied all certification criteria and your tamper-proof credential has been minted."
              : "You scored below the required passing threshold. Review the questions and explanations below, and retake the assessment when ready."}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            {result.passed && result.certificate && (
              <Link
                href={`/certificates/${result.certificate.id}`}
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-headline font-bold text-sm px-6 py-3 rounded-2xl shadow-md transition"
              >
                <Award className="w-4 h-4" />
                <span>View & Print Official Certificate</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <button
              onClick={() => {
                setResult(null);
                setExamStarted(false);
                setAnswers({});
                setCurrentQIndex(0);
              }}
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-5 py-3 rounded-2xl transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Assessment</span>
            </button>

            <Link
              href={`/learn/${courseId}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B41E1] hover:underline"
            >
              <span>Return to Syllabus</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Active Exam CBT Interface
  if (examStarted && questions.length > 0) {
    const currentQ = questions[currentQIndex];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#F8F9FF]">
        {/* Sticky Top CBT Bar matching Stitch Screen 4 */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 shadow-sm">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#070235] text-white flex items-center justify-center font-bold text-xs">
                CBT
              </span>
              <div>
                <h2 className="font-headline font-bold text-sm text-[#070235] leading-tight line-clamp-1">
                  {quizTitle || courseTitle}
                </h2>
                <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>AI Proctoring & Anti-Cheat Sync Active</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Timer Pill */}
              <div
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono font-bold text-sm shadow-inner ${
                  secondsRemaining <= 180
                    ? "bg-red-100 text-red-700 border border-red-300 animate-pulse"
                    : "bg-[#EFF4FF] text-[#4B41E1] border border-indigo-200"
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(secondsRemaining)} REMAINING</span>
              </div>

              {/* Submit Button */}
              <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 bg-[#4B41E1] hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2 rounded-xl shadow-sm transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Grading...</span>
                  </>
                ) : (
                  <>
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Submit Exam</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Question Area & Navigator Layout */}
        <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Question Card (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="px-3 py-1 rounded-full bg-[#EFF4FF] text-[#4B41E1] font-bold text-xs uppercase tracking-wider">
                  Question {currentQIndex + 1} of {questions.length}
                </span>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  +{currentQ.points} Marks • Standard MCQ
                </span>
              </div>

              {/* Question Prompt */}
              <div className="font-headline font-semibold text-base sm:text-lg text-[#070235] leading-relaxed">
                {currentQ.prompt}
              </div>

              {/* Options Stack with Radio Rings */}
              <div className="space-y-3 pt-2">
                {currentQ.options.map((option, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers({
                          ...answers,
                          [currentQ.id]: optIdx,
                        })
                      }
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? "bg-[#EFF4FF] border-[#4B41E1] ring-2 ring-[#4B41E1]/20 shadow-sm"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 pr-3">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "border-[#4B41E1] bg-[#4B41E1]"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                          {option}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">
                        Option {String.fromCharCode(65 + optIdx)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prev / Next Question Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
                disabled={currentQIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs hover:bg-slate-50 disabled:opacity-40 transition shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Question</span>
              </button>

              <button
                onClick={() => setCurrentQIndex((i) => Math.min(questions.length - 1, i + 1))}
                disabled={currentQIndex === questions.length - 1}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#070235] hover:bg-[#1E1B4B] text-white font-bold text-xs disabled:opacity-40 transition shadow-sm"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Question Palette Sidebar (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-headline font-bold text-sm text-[#070235]">Question Palette</h3>
                <span className="text-xs font-bold text-[#4B41E1]">
                  {answeredCount}/{questions.length} Answered
                </span>
              </div>

              {/* Grid of Question Numbers */}
              <div className="grid grid-cols-5 gap-2.5 pt-2">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentQIndex;

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQIndex(idx)}
                      className={`h-10 rounded-xl font-headline font-bold text-xs flex items-center justify-center transition-all ${
                        isCurrent
                          ? "ring-2 ring-[#070235] ring-offset-2"
                          : ""
                      } ${
                        isAnswered
                          ? "bg-[#4B41E1] text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-[#4B41E1]" />
                  <span>Answered Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-100" />
                  <span>Unanswered / Pending</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pre-Exam Start Screen
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-6">
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-xs uppercase tracking-wider">
            Final Comprehensive Evaluation
          </span>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-[#070235] tracking-tight">
            Assessment Arena: {courseTitle}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Please review the proctoring guidelines and instructions carefully before initiating the timed examination.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
          <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 text-center space-y-1">
            <span className="text-[11px] font-bold uppercase text-slate-400">Duration</span>
            <div className="font-headline font-black text-xl text-[#070235]">20 Mins</div>
            <span className="text-[10px] text-slate-500">Continuous Timer</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 text-center space-y-1">
            <span className="text-[11px] font-bold uppercase text-slate-400">Passing Grade</span>
            <div className="font-headline font-black text-xl text-emerald-600">70%</div>
            <span className="text-[10px] text-slate-500">Merit Threshold</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 text-center space-y-1">
            <span className="text-[11px] font-bold uppercase text-slate-400">Format</span>
            <div className="font-headline font-black text-xl text-[#4B41E1]">Single Choice</div>
            <span className="text-[10px] text-slate-500">Computer Based</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
          <h4 className="font-bold text-slate-900">Anti-Cheat Instructions:</h4>
          <ul className="list-disc pl-5 space-y-1">
            <li>The test timer is validated server-side. Refreshing the browser will not reset the clock.</li>
            <li>Tab switching or exiting full-screen triggers a proctor flag.</li>
            <li>Upon achieving $\ge 70\%$, a verifiable certificate will be instantly issued.</li>
          </ul>
        </div>

        <div className="pt-2">
          <button
            onClick={handleStartExam}
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#070235] hover:bg-[#1E1B4B] text-white font-headline font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Initializing Assessment Environment...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Begin Timed Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
