/**
 * @module src/services/quiz.service.ts
 * @description Anti-cheat quiz engine, server-side grading, and certificate issuing.
 * Security Invariants:
 * 1. Question `correctIndex` is stripped from client payloads before submission.
 * 2. Exam time is checked against server-side `startedAt` with a strict 15-second grace window.
 * 3. Certificates are minted only after verifying the passing score threshold.
 */
import prisma from "@/lib/prisma";
import crypto from "crypto";
import { createNotification } from "@/services/notification.service";

export async function startQuizAttempt(courseId: string, userId: string) {
  // 1. Verify enrollment and progress threshold
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    include: { course: { include: { quiz: { include: { questions: true } } } } },
  });

  if (!enrollment) {
    throw new Error("NOT_ENROLLED");
  }

  const course = enrollment.course;
  if (!course.quiz || !course.quiz.isEnabled) {
    throw new Error("QUIZ_DISABLED");
  }

  if (enrollment.progressPct < course.requiredCompletionPct) {
    throw new Error(`PROGRESS_INSUFFICIENT: Need ${course.requiredCompletionPct}% completion to unlock test`);
  }

  if (course.quiz.questions.length === 0) {
    throw new Error("NO_QUESTIONS_FOUND");
  }

  // 2. Check for an active unfinished attempt or create new one
  let activeAttempt = await prisma.quizAttempt.findFirst({
    where: {
      quizId: course.quiz.id,
      userId,
      submittedAt: null,
    },
    orderBy: { startedAt: "desc" },
  });

  // If previous attempt is expired, mark it failed and create a new attempt
  if (activeAttempt) {
    const elapsedSec = (Date.now() - activeAttempt.startedAt.getTime()) / 1000;
    const maxSec = course.quiz.timeLimitMinutes * 60 + 15;
    if (elapsedSec > maxSec) {
      await prisma.quizAttempt.update({
        where: { id: activeAttempt.id },
        data: {
          submittedAt: new Date(),
          scorePct: 0,
          passed: false,
        },
      });
      activeAttempt = null;
    }
  }

  if (!activeAttempt) {
    activeAttempt = await prisma.quizAttempt.create({
      data: {
        quizId: course.quiz.id,
        userId,
        startedAt: new Date(),
      },
    });
  }

  // 3. Prepare sanitized questions (SHUFFLE and STRIP correctIndex)
  const sanitizedQuestions = course.quiz.questions
    .map((q) => {
      let parsedOptions: string[] = [];
      try {
        parsedOptions = typeof q.options === "string" ? JSON.parse(q.options) : q.options;
      } catch {
        parsedOptions = ["A", "B", "C", "D"];
      }

      return {
        id: q.id,
        prompt: q.prompt,
        options: parsedOptions,
        points: q.points,
        orderIndex: q.orderIndex,
      };
    })
    .sort((a, b) => a.orderIndex - b.orderIndex);

  return {
    attemptId: activeAttempt.id,
    quizTitle: course.quiz.title,
    timeLimitMinutes: course.quiz.timeLimitMinutes,
    startedAt: activeAttempt.startedAt,
    passingScorePct: course.passingScorePct,
    questions: sanitizedQuestions,
  };
}

export async function submitQuizAttempt(
  courseId: string,
  userId: string,
  attemptId: string,
  answers: Record<string, number>
) {
  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          course: true,
          questions: true,
        },
      },
    },
  });

  if (!attempt || attempt.userId !== userId) {
    throw new Error("INVALID_ATTEMPT");
  }

  if (attempt.submittedAt !== null) {
    throw new Error("ATTEMPT_ALREADY_SUBMITTED");
  }

  // Check elapsed time against limit + 15s grace buffer
  const elapsedSec = (Date.now() - attempt.startedAt.getTime()) / 1000;
  const maxSec = attempt.quiz.timeLimitMinutes * 60 + 15;
  if (elapsedSec > maxSec) {
    await prisma.quizAttempt.update({
      where: { id: attempt.id },
      data: {
        submittedAt: new Date(),
        scorePct: 0,
        passed: false,
        answersJson: JSON.stringify(answers),
      },
    });
    throw new Error("TIME_LIMIT_EXCEEDED");
  }

  // Server-side Grading
  const questions = attempt.quiz.questions;
  let totalPoints = 0;
  let earnedPoints = 0;
  const breakdown: Array<{
    questionId: string;
    prompt: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    points: number;
  }> = [];

  for (const q of questions) {
    totalPoints += q.points;
    const selected = answers[q.id];
    const isCorrect = selected !== undefined && selected === q.correctIndex;
    if (isCorrect) {
      earnedPoints += q.points;
    }
    breakdown.push({
      questionId: q.id,
      prompt: q.prompt,
      selectedIndex: selected ?? -1,
      correctIndex: q.correctIndex,
      isCorrect,
      points: q.points,
    });
  }

  const scorePct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = scorePct >= attempt.quiz.course.passingScorePct;

  // Record submission in database
  await prisma.quizAttempt.update({
    where: { id: attempt.id },
    data: {
      submittedAt: new Date(),
      scorePct,
      passed,
      answersJson: JSON.stringify(answers),
    },
  });

  // Compute genuine cohort standing from persisted QuizAttempt records
  const submittedAttempts = await prisma.quizAttempt.findMany({
    where: {
      quizId: attempt.quizId,
      submittedAt: { not: null },
      scorePct: { not: null },
    },
    select: {
      userId: true,
      scorePct: true,
    },
  });

  const bestScoreByLearner = new Map<string, number>();
  for (const row of submittedAttempts) {
    const score = row.scorePct ?? 0;
    const prev = bestScoreByLearner.get(row.userId);
    if (prev === undefined || score > prev) {
      bestScoreByLearner.set(row.userId, score);
    }
  }

  const totalCandidates = Math.max(1, bestScoreByLearner.size);
  const currentLearnerBest = Math.max(scorePct, bestScoreByLearner.get(userId) ?? scorePct);
  let strictlyHigherCount = 0;
  bestScoreByLearner.forEach((bestScore) => {
    if (bestScore > currentLearnerBest) {
      strictlyHigherCount++;
    }
  });
  const rank = strictlyHigherCount + 1;
  const percentile =
    totalCandidates <= 1
      ? "100.0"
      : (((totalCandidates - rank) / (totalCandidates - 1)) * 100).toFixed(1);

  const cohortStats = {
    rank,
    totalCandidates,
    percentile,
  };

  // If passed, atomically mint or retrieve Certificate
  let certificate = null;
  if (passed) {
    certificate = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!certificate) {
      // SL-2026-XXXX-XXXX
      const part1 = crypto.randomBytes(2).toString("hex").toUpperCase();
      const part2 = crypto.randomBytes(2).toString("hex").toUpperCase();
      const certificateCode = `SL-2026-${part1}-${part2}`;

      certificate = await prisma.certificate.create({
        data: {
          certificateCode,
          userId,
          courseId,
          scorePct,
        },
      });

      try {
        await createNotification(userId, {
          title: "Official Verified Certificate Issued!",
          message: `Congratulations! You passed ${attempt.quiz.course.title} with a final score of ${scorePct}%. Your certificate ${certificateCode} is ready to view.`,
          type: "achievement",
          linkUrl: `/certificates/${certificate.id}`,
        });
      } catch (notifErr) {
        console.warn("Could not dispatch certificate notification:", notifErr);
      }
    }
  }

  return {
    scorePct,
    passed,
    passingScorePct: attempt.quiz.course.passingScorePct,
    totalPoints,
    earnedPoints,
    breakdown,
    certificate,
    cohortStats,
  };
}
