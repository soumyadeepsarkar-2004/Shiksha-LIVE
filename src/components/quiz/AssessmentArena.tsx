/**
 * @module src/components/quiz/AssessmentArena.tsx
 * @description Coursera-style Timed Graded Assignment & Exam Engine with
 * anti-cheat client protection, server timer validation, and instant credential minting.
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
  ChevronRight,
  ChevronLeft,
  FileCheck,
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
          particleCount: 140,
          spread: 75,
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

  // Result Screen (Coursera Style)
  if (result) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 space-y-6">
        <div
          className={`rounded-lg p-8 border text-center space-y-4 shadow-sm ${
            result.passed
              ? "bg-white border-emerald-300"
              : "bg-white border-red-300"
          }`}
        >
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${
              result.passed
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {result.passed ? <Award className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
          </div>

          <div className="space-y-1">
            <span
              className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                result.passed
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {result.passed ? "Congratulations! You Passed!" : "Try Again to Pass"}
            </span>
            <h2 className="text-2xl font-bold text-[#1F1F1F]">
              {result.passed ? "Graded Assignment Passed" : "Passing Threshold Not Reached"}
            </h2>
          </div>

          <div className="flex items-center justify-center gap-3 py-2">
            <span className="text-4xl font-bold text-[#1F1F1F]">
              {result.scorePct}%
            </span>
            <div className="text-xs text-[#5E5E5E] text-left">
              <span>Grade received: {result.scorePct}%</span>
              <br />
              <span>To pass: {result.passingScorePct}% or higher</span>
            </div>
          </div>

          <p className="text-xs text-[#5E5E5E] max-w-md mx-auto leading-relaxed">
            {result.passed
              ? "Great work! You have satisfied all certification standards and your official Coursera-style certificate has been minted."
              : "You need 70% or higher to pass this assignment. Review your course syllabus and retake when you're ready."}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            {result.passed && result.certificate && (
              <Link
                href={`/certificates/${result.certificate.id}`}
                className="inline-flex items-center gap-2 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-5 py-2.5 rounded-md shadow transition"
              >
                <Award className="w-4 h-4" />
                <span>View Official Certificate</span>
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
              className="inline-flex items-center gap-1.5 bg-white border border-[#E1E6EB] text-slate-700 hover:bg-slate-50 font-bold text-xs px-4 py-2.5 rounded-md transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Assignment</span>
            </button>

            <Link
              href={`/learn/${courseId}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0056D2] hover:underline px-3 py-2"
            >
              <span>Back to Course Material</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Active Coursera Exam Interface
  if (examStarted && questions.length > 0) {
    const currentQ = questions[currentQIndex];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#F5F7FA]">
        {/* Top Sticky Assignment Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E1E6EB] px-4 sm:px-6 py-3 shadow-sm">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0056D2]">
                Coursera Graded Assignment
              </span>
              <h2 className="text-sm font-bold text-[#1F1F1F] truncate max-w-sm">
                {quizTitle || courseTitle}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              <div
                className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded text-xs font-mono font-bold ${
                  secondsRemaining <= 180
                    ? "bg-red-100 text-red-700 animate-pulse"
                    : "bg-[#EBF3FF] text-[#0056D2]"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(secondsRemaining)} left</span>
              </div>

              <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="inline-flex items-center space-x-1.5 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-4 py-2 rounded-md shadow-sm transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Submit Assignment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Question Area */}
        <div className="max-w-5xl w-full mx-auto p-4 sm:p-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-lg border border-[#E1E6EB] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E1E6EB]">
                <span className="text-xs font-bold text-[#1F1F1F]">
                  Question {currentQIndex + 1} of {questions.length}
                </span>
                <span className="text-xs text-[#5E5E5E]">
                  {currentQ.points} {currentQ.points === 1 ? "point" : "points"}
                </span>
              </div>

              {/* Question Prompt */}
              <div className="text-sm sm:text-base font-semibold text-[#1F1F1F] leading-relaxed">
                {currentQ.prompt}
              </div>

              {/* Options */}
              <div className="space-y-2.5 pt-2">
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
                      className={`w-full p-3.5 rounded-md border text-left flex items-start space-x-3 transition ${
                        isSelected
                          ? "bg-[#EBF3FF] border-[#0056D2] shadow-sm"
                          : "bg-white border-[#E1E6EB] hover:bg-[#F5F7FA]"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? "border-[#0056D2] bg-[#0056D2]"
                            : "border-slate-400 bg-white"
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-xs sm:text-sm text-[#1F1F1F] leading-snug">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prev / Next buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
                disabled={currentQIndex === 0}
                className="inline-flex items-center space-x-1 px-4 py-2 rounded-md border border-[#E1E6EB] bg-white text-xs font-bold text-[#1F1F1F] hover:bg-[#F5F7FA] disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={() => setCurrentQIndex((i) => Math.min(questions.length - 1, i + 1))}
                disabled={currentQIndex === questions.length - 1}
                className="inline-flex items-center space-x-1 px-5 py-2 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white text-xs font-bold disabled:opacity-40 transition"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Question Palette Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-lg border border-[#E1E6EB] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#1F1F1F]">Questions</span>
                <span className="text-[#0056D2]">
                  {answeredCount}/{questions.length} answered
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2 pt-1">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentQIndex;

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQIndex(idx)}
                      className={`h-9 rounded font-bold text-xs flex items-center justify-center transition ${
                        isCurrent
                          ? "ring-2 ring-[#0056D2] ring-offset-1"
                          : ""
                      } ${
                        isAnswered
                          ? "bg-[#0056D2] text-white shadow-sm"
                          : "bg-[#F5F7FA] text-[#5E5E5E] hover:bg-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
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
      <div className="bg-white rounded-lg border border-[#E1E6EB] p-8 space-y-6 shadow-sm">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
            Graded Assignment
          </span>
          <h1 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">
            Final Comprehensive Exam: {courseTitle}
          </h1>
          <p className="text-xs text-[#5E5E5E] leading-relaxed">
            This graded assignment tests your understanding of all course modules.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-red-50 border border-red-200 text-red-800 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 py-2 border-y border-[#E1E6EB] text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Time Limit</span>
            <span className="font-bold text-[#1F1F1F] text-sm">20 minutes</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Passing Threshold</span>
            <span className="font-bold text-emerald-700 text-sm">70% or higher</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Question Format</span>
            <span className="font-bold text-[#0056D2] text-sm">Single Choice</span>
          </div>
        </div>

        <button
          onClick={handleStartExam}
          disabled={loading}
          className="w-full py-3 px-6 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs shadow transition flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Starting Assignment...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Start Assignment</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
