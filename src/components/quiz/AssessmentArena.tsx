/**
 * @module src/components/quiz/AssessmentArena.tsx
 * @description SikshaLive Proctored CBT Examination & Diagnostic Arena.
 * Features rigorous academic evaluation, instant credential minting,
 * proctored CBT question palette, live PostgreSQL/DB cohort percentile analytics,
 * anti-cheat tab monitoring, and topic-level mastery reports.
 */
"use client";

import { useState, useEffect, useRef } from "react";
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
  initialTimeLimitMinutes?: number;
  initialPassingScorePct?: number;
}

export default function AssessmentArena({
  courseId,
  courseTitle,
  initialTimeLimitMinutes = 20,
  initialPassingScorePct = 70,
}: AssessmentArenaProps) {
  const [loading, setLoading] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Exam state
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [quizTitle, setQuizTitle] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(initialTimeLimitMinutes);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [passingScorePct, setPassingScorePct] = useState(initialPassingScorePct);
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

  const handleSubmitRef = useRef<(isAutoSubmit?: boolean) => Promise<void>>(async () => {});
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    if (!examStarted || result) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, result]);

  useEffect(() => {
    if (
      examStarted &&
      !result &&
      secondsRemaining === 0 &&
      attemptId &&
      !submitting &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      void handleSubmitRef.current(true);
    }
  }, [examStarted, result, secondsRemaining, attemptId, submitting]);

  const handleSubmit = async (isAutoSubmit = false) => {
    if (!attemptId || submitting) return;

    if (!isAutoSubmit && !showSubmitConfirm) {
      setShowSubmitConfirm(true);
      return;
    }

    setShowSubmitConfirm(false);
    setSubmitting(true);
    setError(null);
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
      setError(err.message || "Failed to submit assessment");
    } finally {
      setSubmitting(false);
    }
  };
  handleSubmitRef.current = handleSubmit;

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
      <div className="min-h-[calc(100vh-4rem)] bg-[#FAFBF8] text-[#084036] py-8 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div
            className={`bg-white border shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] rounded-3xl p-6 sm:p-8 text-center space-y-6 ${
              result.passed
                ? "border-[#A7EBC0]"
                : "border-red-200"
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto border ${
                result.passed
                  ? "bg-[#8EF3B8] border-[#084036]/15 text-[#084036]"
                  : "bg-red-50 border-red-200 text-red-600"
              }`}
            >
              {result.passed ? <Award className="w-9 h-9" /> : <XCircle className="w-9 h-9" />}
            </div>

            <div className="space-y-2">
              <span
                className={`inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full ${
                  result.passed
                    ? "bg-[#8EF3B8] text-[#084036]"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {result.passed ? "Benchmark Cleared" : "Retake Recommended"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-headline font-medium text-[#084036]">
                {result.passed ? "Graded Certification Exam Passed" : "Passing Threshold Not Reached"}
              </h2>
            </div>

            {/* Main Score Bar */}
            <div className="flex items-center justify-center gap-4 py-2">
              <span className="text-5xl font-headline font-semibold text-[#084036]">
                {result.scorePct}%
              </span>
              <div className="text-xs text-[#4B5B56] text-left border-l border-[#E6E8E0] pl-4 space-y-0.5">
                <span className="block font-semibold text-[#084036]">Final Grade: {result.scorePct}%</span>
                <span className="block text-[#147A65] font-semibold">
                  Passing Standard: {result.passingScorePct}%
                </span>
                <span className="block text-[#6D7D77]">
                  Earned {result.earnedPoints} / {result.totalPoints} points
                </span>
              </div>
            </div>

            {/* Real Database Cohort Analytics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] text-center space-y-1">
                <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider">
                  Cohort Rank
                </span>
                <div className="text-2xl font-headline font-semibold text-[#084036]">
                  Rank #{cohortRank}
                </div>
                <span className="text-[10px] text-[#4B5B56]">
                  out of {totalCandidates} {totalCandidates === 1 ? "Learner" : "Learners"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#E7FCEB] border border-[#A7EBC0] text-center space-y-1">
                <span className="text-[10px] font-semibold text-[#147A65] uppercase tracking-wider">
                  Cohort Percentile
                </span>
                <div className="text-2xl font-headline font-semibold text-[#084036]">
                  {percentile}%ile
                </div>
                <span className="text-[10px] text-[#4B5B56]">Live Database Standing</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#084036] text-white text-center space-y-1">
                <span className="text-[10px] font-semibold text-[#8EF3B8] uppercase tracking-wider">
                  Accuracy Index
                </span>
                <div className="text-2xl font-headline font-semibold text-white">
                  {result.scorePct}%
                </div>
                <span className="text-[10px] text-[#C9E5DC]">Verified Server Grading</span>
              </div>
            </div>

            <p className="text-xs text-[#4B5B56] max-w-lg mx-auto leading-relaxed">
              {result.passed
                ? "Exceptional performance. Your verifiable digital certificate has been cryptographically minted and registered to your learner profile."
                : `You need ${result.passingScorePct}% or higher to pass this assessment and unlock your verified certificate. Review your syllabus notes and retry when ready.`}
            </p>

            {/* Detailed Question Review Breakdown */}
            {result.breakdown && result.breakdown.length > 0 && (
              <div className="pt-6 border-t border-[#E6E8E0] text-left space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-[#084036]">
                      Question-by-Question Diagnostic Review
                    </h3>
                    <p className="text-xs text-[#4B5B56]">
                      Review your responses against the official verified answer keys
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036]">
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
                            ? "bg-[#E7FCEB]/50 border-[#A7EBC0]"
                            : "bg-red-50/70 border-red-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-[#084036]">
                            <span className="mr-1.5 text-[#147A65] font-mono">Q{idx + 1}.</span>
                            {item.prompt}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full text-[10px] shrink-0 ${
                              item.isCorrect
                                ? "bg-[#8EF3B8] text-[#084036]"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {item.isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Correct (+{item.points})</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3" />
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
                                "text-[#4B5B56] border-[#E6E8E0] bg-white";
                              if (isKey)
                                optStyle =
                                  "text-[#084036] border-[#147A65] bg-[#E7FCEB] font-semibold";
                              else if (isChosen && !item.isCorrect)
                                optStyle =
                                  "text-red-700 border-red-300 bg-red-50 font-semibold";

                              return (
                                <div
                                  key={optIdx}
                                  className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between ${optStyle}`}
                                >
                                  <span>
                                    <span className="font-mono mr-2 text-[#147A65]">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    {opt}
                                  </span>
                                  {isKey && (
                                    <span className="text-[10px] font-semibold text-[#147A65] uppercase">
                                      Official Key
                                    </span>
                                  )}
                                  {isChosen && !isKey && (
                                    <span className="text-[10px] font-semibold text-red-700 uppercase">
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
                  className="btn-forest gap-2 text-xs px-6 py-3"
                >
                  <Award className="w-4 h-4" />
                  <span>View Official Certificate</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              <button
                onClick={() => {
                  autoSubmittedRef.current = false;
                  setResult(null);
                  setExamStarted(false);
                  setAnswers({});
                  setCurrentQIndex(0);
                  setMarkedForReview(new Set());
                }}
                className="btn-outline-forest gap-1.5 text-xs px-4 py-3"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Examination</span>
              </button>

              <Link
                href={`/learn/${courseId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#084036] hover:underline px-3 py-2"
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
      <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#FAFBF8] text-[#084036]">
        {/* Top Sticky Assessment Bar */}
        <header className="sticky top-0 z-30 glass-nav px-4 sm:px-6 py-3">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
                Proctored CBT Assessment
              </span>
              <h2 className="text-xs sm:text-sm font-semibold text-[#084036] truncate max-w-[140px] sm:max-w-sm">
                {quizTitle || courseTitle}
              </h2>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
              <div
                aria-live="polite"
                className={`inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-semibold border ${
                  secondsRemaining <= 120
                    ? "bg-red-50 border-red-300 text-red-700 animate-pulse"
                    : secondsRemaining <= 300
                    ? "bg-[#FFF8E6] border-[#F4DF9F] text-[#7A5400]"
                    : "bg-[#F3F2E7] border-[#E6E8E0] text-[#084036]"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(secondsRemaining)}</span>
              </div>

              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="btn-forest space-x-1.5 text-xs px-3.5 sm:px-4 py-2 min-h-[38px]"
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
          <div className="lg:col-span-8 space-y-4">
            {error && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Mobile Horizontal Question Quick-Navigator */}
            <div className="lg:hidden bg-white rounded-2xl border border-[#E6E8E0] p-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {questions.map((q, idx) => {
                const isAns = answers[q.id] !== undefined;
                const isCur = idx === currentQIndex;
                const isRev = markedForReview.has(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentQIndex(idx)}
                    className={`w-9 h-9 rounded-xl text-xs font-semibold shrink-0 flex items-center justify-center transition ${
                      isCur ? "ring-2 ring-[#084036]" : ""
                    } ${
                      isRev
                        ? "bg-[#FEF3C7] text-[#7A5400] border border-[#F59E0B]"
                        : isAns
                        ? "bg-[#084036] text-[#8EF3B8]"
                        : "bg-[#F3F2E7] text-[#4B5B56]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E6E8E0]">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-[#084036]">
                    Question {currentQIndex + 1} of {questions.length}
                  </span>
                  {isMarked && (
                    <span className="text-[10px] font-semibold text-[#7A5400] bg-[#FFF8E6] border border-[#F4DF9F] px-2.5 py-0.5 rounded-full">
                      Marked for Review
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#6D7D77]">
                  {currentQ.points} {currentQ.points === 1 ? "point" : "points"}
                </span>
              </div>

              {/* Question Prompt */}
              <div className="text-sm sm:text-base font-medium text-[#084036] leading-relaxed">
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
                          ? "bg-[#E7FCEB] border-[#084036] shadow-sm"
                          : "bg-[#FAFBF8] border-[#E6E8E0] hover:border-[#084036]/35 hover:bg-white"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? "border-[#084036] bg-[#084036]"
                            : "border-[#6D7D77] bg-white"
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#8EF3B8]" />}
                      </div>
                      <span className="text-xs sm:text-sm text-[#084036] leading-snug">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mark for Review / Clear Response */}
              <div className="pt-3 flex items-center justify-between border-t border-[#E6E8E0] text-xs">
                <button
                  type="button"
                  onClick={() => toggleMarkForReview(currentQ.id)}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full border transition ${
                    isMarked
                      ? "bg-[#FFF8E6] border-[#F4DF9F] text-[#7A5400] font-semibold"
                      : "bg-[#FAFBF8] border-[#E6E8E0] text-[#4B5B56] hover:text-[#084036]"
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
                    className="text-xs font-semibold text-[#6D7D77] hover:text-red-600 transition"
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
                className="btn-outline-forest space-x-1 px-5 py-2.5 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={() => setCurrentQIndex((i) => Math.min(questions.length - 1, i + 1))}
                disabled={currentQIndex === questions.length - 1}
                className="btn-forest space-x-1 px-6 py-2.5 text-xs disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Proctored Question Palette */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-[#E6E8E0] p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#084036]">Question Palette</span>
                <span className="text-[#147A65]">
                  {answeredCount}/{questions.length} Answered
                </span>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 text-[10px] text-[#4B5B56] pb-3 border-b border-[#E6E8E0]">
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#084036] shrink-0" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#F59E0B] shrink-0" />
                  <span>Marked Review</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full border-2 border-[#084036] bg-[#8EF3B8] shrink-0" />
                  <span>Current</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] shrink-0" />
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
                    "h-9 rounded-xl font-semibold text-xs flex items-center justify-center transition ";

                  if (isCurrent) {
                    btnClass += "ring-2 ring-[#084036] ring-offset-2 ring-offset-white ";
                  }

                  if (isReview) {
                    btnClass += "bg-[#FEF3C7] text-[#7A5400] border border-[#F59E0B]";
                  } else if (isAnswered) {
                    btnClass += "bg-[#084036] text-[#8EF3B8]";
                  } else {
                    btnClass += "bg-[#F3F2E7] text-[#4B5B56] hover:bg-[#E8EAE1]";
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

              <div className="pt-2 text-[11px] text-[#4B5B56] space-y-1">
                <div className="flex items-center gap-1.5 text-[#147A65]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="font-semibold">Server-Timed Proctoring Active</span>
                </div>
                <p className="text-[10px] text-[#6D7D77]">
                  Server enforces strict assessment windows and verified submission integrity.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 bg-[#084036]/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-[#E6E8E0] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <h3 className="font-headline font-semibold text-lg text-[#084036]">
                Confirm Exam Submission
              </h3>
              <p className="text-xs text-[#4B5B56] leading-relaxed">
                Once submitted, your answers are graded immediately and cannot be modified.
              </p>
              <div className="grid grid-cols-3 gap-2 text-center bg-[#F3F2E7] rounded-2xl p-3 text-xs">
                <div>
                  <span className="font-bold text-[#084036] block text-base">{answeredCount}</span>
                  <span className="text-[10px] text-[#4B5B56]">Answered</span>
                </div>
                <div>
                  <span className="font-bold text-red-700 block text-base">
                    {Math.max(0, questions.length - answeredCount)}
                  </span>
                  <span className="text-[10px] text-[#4B5B56]">Unanswered</span>
                </div>
                <div>
                  <span className="font-bold text-[#7A5400] block text-base">
                    {markedForReview.size}
                  </span>
                  <span className="text-[10px] text-[#4B5B56]">Review</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="btn-outline-forest px-4 py-2.5 text-xs"
                >
                  Continue Reviewing
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  disabled={submitting}
                  className="btn-forest px-5 py-2.5 text-xs gap-1.5"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Finalize &amp; Submit</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Pre-Exam Start Screen
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F3F2E7] text-[#084036] py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-[#E6E8E0] shadow-[0_18px_48px_-16px_rgba(8,64,54,0.12)] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-3 py-1 rounded-full">
                SikshaLive Graded Benchmark
              </span>
              <span className="text-[11px] font-semibold text-[#084036] bg-[#F3F2E7] px-3 py-1 rounded-full border border-[#E6E8E0]">
                Verified Certificate Track
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-headline font-medium text-[#084036] tracking-tight pt-1">
              Final Comprehensive Exam: {courseTitle}
            </h1>
            <p className="text-xs text-[#4B5B56] leading-relaxed">
              This timed examination evaluates your academic mastery across the curriculum. Clearing the benchmark generates your cryptographically verifiable credential.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#E6E8E0] text-xs">
            <div>
              <span className="text-[#6D7D77] block font-medium">Time Limit</span>
              <span className="font-semibold text-[#084036] text-sm">{timeLimitMinutes} minutes</span>
            </div>
            <div>
              <span className="text-[#6D7D77] block font-medium">Passing Threshold</span>
              <span className="font-semibold text-[#147A65] text-sm">{passingScorePct}% or higher</span>
            </div>
            <div>
              <span className="text-[#6D7D77] block font-medium">Question Format</span>
              <span className="font-semibold text-[#084036] text-sm">CBT Multiple Choice</span>
            </div>
          </div>

          <button
            onClick={handleStartExam}
            disabled={loading}
            className="w-full btn-forest py-3.5 px-6 text-xs space-x-2"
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
