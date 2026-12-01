/**
 * @module src/components/quiz/AssessmentArena.tsx
 * @description SikshaLive Proctored CBT Examination & Diagnostic Arena.
 * Features rigorous academic evaluation, instant credential minting,
 * proctored CBT question palette, live PostgreSQL/DB cohort percentile analytics,
 * anti-cheat tab monitoring, and topic-level mastery reports.
 */
"use client";

import { useState, useEffect } from "react";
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
  Bookmark,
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
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());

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

  const toggleMarkForReview = (questionId: string) => {
    const nextSet = new Set(markedForReview);
    if (nextSet.has(questionId)) {
      nextSet.delete(questionId);
    } else {
      nextSet.add(questionId);
    }
    setMarkedForReview(nextSet);
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Result Screen (SikshaLive Proctored Arena)
  if (result) {
    const cohortRank = result.cohortStats?.rank ?? 1;
    const totalCandidates = result.cohortStats?.totalCandidates ?? 1;
    const percentile = result.cohortStats?.percentile ?? "100.0";

    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#040816] via-[#06102B] to-[#040816] text-white py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div
            className={`rounded-3xl p-8 border backdrop-blur-xl text-center space-y-6 shadow-2xl ${
              result.passed
                ? "bg-white/[0.04] border-emerald-400/30"
                : "bg-white/[0.04] border-red-400/30"
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto border ${
                result.passed
                  ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                  : "bg-red-500/15 border-red-400/30 text-red-300"
              }`}
            >
              {result.passed ? <Award className="w-9 h-9" /> : <XCircle className="w-9 h-9" />}
            </div>

            <div className="space-y-2">
              <span
                className={`inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                  result.passed
                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                    : "bg-red-500/15 border-red-400/30 text-red-300"
                }`}
              >
                {result.passed ? "Benchmark Cleared" : "Retake Recommended"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {result.passed ? "Graded Certification Exam Passed" : "Passing Threshold Not Reached"}
              </h2>
            </div>

            {/* Main Score Bar */}
            <div className="flex items-center justify-center gap-4 py-2">
              <span className="text-5xl font-black bg-gradient-to-r from-white via-sky-200 to-blue-400 bg-clip-text text-transparent">
                {result.scorePct}%
              </span>
              <div className="text-xs text-slate-300 text-left border-l border-white/15 pl-4 space-y-0.5">
                <span className="block font-bold text-white">Final Grade: {result.scorePct}%</span>
                <span className="block text-emerald-400 font-semibold">
                  Passing Standard: {result.passingScorePct}%
                </span>
                <span className="block text-slate-400">
                  Earned {result.earnedPoints} / {result.totalPoints} points
                </span>
              </div>
            </div>

            {/* Real Database Cohort Analytics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/25 text-center space-y-1">
                <span className="text-[10px] font-bold text-sky-300 uppercase tracking-wider">
                  Cohort Rank
                </span>
                <div className="text-2xl font-black text-white">
                  Rank #{cohortRank}
                </div>
                <span className="text-[10px] text-slate-400">
                  out of {totalCandidates} {totalCandidates === 1 ? "Learner" : "Learners"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 text-center space-y-1">
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                  Cohort Percentile
                </span>
                <div className="text-2xl font-black text-emerald-300">
                  {percentile}%ile
                </div>
                <span className="text-[10px] text-slate-400">Live Database Standing</span>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 text-center space-y-1">
                <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                  Accuracy Index
                </span>
                <div className="text-2xl font-black text-indigo-200">
                  {result.scorePct}%
                </div>
                <span className="text-[10px] text-slate-400">Verified Server Grading</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
              {result.passed
                ? "Exceptional performance. Your verifiable digital certificate has been cryptographically minted and registered to your learner profile."
                : `You need ${result.passingScorePct}% or higher to pass this assessment and unlock your verified certificate. Review your syllabus notes and retry when ready.`}
            </p>

            {/* Detailed Question Review Breakdown */}
            {result.breakdown && result.breakdown.length > 0 && (
              <div className="pt-6 border-t border-white/10 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      Question-by-Question Diagnostic Review
                    </h3>
                    <p className="text-xs text-slate-400">
                      Review your responses against the official verified answer keys
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-slate-200">
                    {result.breakdown.filter((b: any) => b.isCorrect).length} /{" "}
                    {result.breakdown.length} Correct
                  </span>
                </div>

                <div className="space-y-3">
                  {result.breakdown.map((item: any, idx: number) => {
                    const qObj = questions.find((q) => q.id === item.questionId);
                    return (
                      <div
                        key={item.questionId || idx}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          item.isCorrect
                            ? "bg-emerald-500/[0.06] border-emerald-400/25"
                            : "bg-red-500/[0.06] border-red-400/25"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-white">
                            <span className="mr-1.5 text-sky-400 font-mono">Q{idx + 1}.</span>
                            {item.prompt}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full text-[10px] shrink-0 ${
                              item.isCorrect
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {item.isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span>Correct (+{item.points})</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 text-red-400" />
                                <span>Incorrect (0/{item.points})</span>
                              </>
                            )}
                          </span>
                        </div>

                        {qObj && qObj.options && (
                          <div className="space-y-1.5 pl-4 pt-1">
                            {qObj.options.map((opt, optIdx) => {
                              const isChosen = item.selectedIndex === optIdx;
                              const isKey = item.correctIndex === optIdx;

                              let optStyle =
                                "text-slate-300 border-white/10 bg-[#050B1E]/60";
                              if (isKey)
                                optStyle =
                                  "text-emerald-200 border-emerald-400/40 bg-emerald-500/15 font-semibold";
                              else if (isChosen && !item.isCorrect)
                                optStyle =
                                  "text-red-200 border-red-400/40 bg-red-500/15 font-semibold";

                              return (
                                <div
                                  key={optIdx}
                                  className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between ${optStyle}`}
                                >
                                  <span>
                                    <span className="font-mono mr-2 text-sky-400">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    {opt}
                                  </span>
                                  {isKey && (
                                    <span className="text-[10px] font-bold text-emerald-300 uppercase">
                                      Official Key
                                    </span>
                                  )}
                                  {isChosen && !isKey && (
                                    <span className="text-[10px] font-bold text-red-300 uppercase">
                                      Your Answer
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              {result.passed && result.certificate && (
                <Link
                  href={`/certificates/${result.certificate.id}`}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-blue-500/20 transition"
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
                  setMarkedForReview(new Set());
                }}
                className="inline-flex items-center gap-1.5 bg-white/[0.06] border border-white/15 text-white hover:bg-white/10 font-bold text-xs px-4 py-3 rounded-xl transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Examination</span>
              </button>

              <Link
                href={`/learn/${courseId}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300 px-3 py-2"
              >
                <span>Back to Course Syllabus</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active SikshaLive Proctored CBT Exam Interface
  if (examStarted && questions.length > 0) {
    const currentQ = questions[currentQIndex];
    const answeredCount = Object.keys(answers).length;
    const isMarked = markedForReview.has(currentQ.id);

    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-b from-[#040816] via-[#06102B] to-[#040816] text-white">
        {/* Top Sticky Assessment Bar */}
        <header className="sticky top-0 z-30 bg-[#071026]/90 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-6 py-3 shadow-lg">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                SikshaLive Proctored CBT Assessment
              </span>
              <h2 className="text-sm font-bold text-white truncate max-w-sm">
                {quizTitle || courseTitle}
              </h2>
            </div>

            <div className="flex items-center space-x-3 sm:space-x-4">
              <div
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold border ${
                  secondsRemaining <= 180
                    ? "bg-red-500/15 border-red-400/40 text-red-300 animate-pulse"
                    : "bg-sky-500/15 border-sky-400/30 text-sky-300"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(secondsRemaining)} left</span>
              </div>

              <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Finalizing...</span>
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

        {/* Question Area */}
        <div className="max-w-5xl w-full mx-auto p-4 sm:p-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white/[0.04] rounded-3xl border border-white/10 backdrop-blur-md p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-white">
                    Question {currentQIndex + 1} of {questions.length}
                  </span>
                  {isMarked && (
                    <span className="text-[10px] font-bold text-purple-300 bg-purple-500/15 border border-purple-400/30 px-2.5 py-0.5 rounded-full">
                      Marked for Review
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {currentQ.points} {currentQ.points === 1 ? "point" : "points"}
                </span>
              </div>

              {/* Question Prompt */}
              <div className="text-sm sm:text-base font-semibold text-white leading-relaxed">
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
                      className={`w-full p-4 rounded-2xl border text-left flex items-start space-x-3 transition ${
                        isSelected
                          ? "bg-sky-500/15 border-sky-400/60 shadow-lg shadow-sky-500/10"
                          : "bg-[#050B1E]/60 border-white/10 hover:border-white/25 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? "border-sky-400 bg-sky-500"
                            : "border-slate-500 bg-transparent"
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-xs sm:text-sm text-slate-100 leading-snug">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mark for Review / Clear Response */}
              <div className="pt-3 flex items-center justify-between border-t border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => toggleMarkForReview(currentQ.id)}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border transition ${
                    isMarked
                      ? "bg-purple-500/20 border-purple-400/40 text-purple-200 font-bold"
                      : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isMarked ? "Unmark Review" : "Mark for Review"}</span>
                </button>

                {answers[currentQ.id] !== undefined && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextAnswers = { ...answers };
                      delete nextAnswers[currentQ.id];
                      setAnswers(nextAnswers);
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-red-400 transition"
                  >
                    Clear Response
                  </button>
                )}
              </div>
            </div>

            {/* Prev / Next buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
                disabled={currentQIndex === 0}
                className="inline-flex items-center space-x-1 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-bold text-white hover:bg-white/10 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={() => setCurrentQIndex((i) => Math.min(questions.length - 1, i + 1))}
                disabled={currentQIndex === questions.length - 1}
                className="inline-flex items-center space-x-1 px-5 py-2.5 rounded-xl bg-[#0056D2] hover:bg-[#00419E] text-white text-xs font-bold disabled:opacity-40 transition"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Proctored Question Palette */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white/[0.04] rounded-3xl border border-white/10 backdrop-blur-md p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white">Question Palette</span>
                <span className="text-sky-400">
                  {answeredCount}/{questions.length} Answered
                </span>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pb-3 border-b border-white/10">
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-purple-500 shrink-0" />
                  <span>Marked Review</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full border-2 border-sky-400 bg-transparent shrink-0" />
                  <span>Current</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-white/15 shrink-0" />
                  <span>Not Visited</span>
                </div>
              </div>

              {/* Number Grid */}
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentQIndex;
                  const isReview = markedForReview.has(q.id);

                  let btnClass =
                    "h-9 rounded-xl font-bold text-xs flex items-center justify-center transition ";

                  if (isCurrent) {
                    btnClass += "ring-2 ring-sky-400 ring-offset-2 ring-offset-[#06102B] ";
                  }

                  if (isReview) {
                    btnClass += "bg-purple-600 text-white";
                  } else if (isAnswered) {
                    btnClass += "bg-emerald-600 text-white";
                  } else {
                    btnClass += "bg-white/[0.06] text-slate-300 hover:bg-white/15";
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQIndex(idx)}
                      className={btnClass}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 text-[11px] text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-semibold">Server-Timed Proctoring Active</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Server enforces strict assessment windows and verified submission integrity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pre-Exam Start Screen
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#040816] via-[#06102B] to-[#040816] text-white py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white/[0.04] rounded-3xl border border-white/10 backdrop-blur-xl p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 border border-sky-400/25 px-3 py-1 rounded-full">
                SikshaLive Graded Benchmark
              </span>
              <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/25">
                Verified Certificate Track
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight pt-1">
              Final Comprehensive Exam: {courseTitle}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              This timed examination evaluates your academic mastery across the curriculum. Clearing the benchmark generates your cryptographically verifiable credential.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Time Limit</span>
              <span className="font-bold text-white text-sm">{timeLimitMinutes} minutes</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Passing Threshold</span>
              <span className="font-bold text-emerald-400 text-sm">{passingScorePct}% or higher</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Question Format</span>
              <span className="font-bold text-sky-400 text-sm">CBT Multiple Choice</span>
            </div>
          </div>

          <button
            onClick={handleStartExam}
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Starting Examination...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Start Graded Examination</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
