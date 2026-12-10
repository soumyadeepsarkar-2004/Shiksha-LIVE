/**
 * @module src/services/quiz.service.ts
 * @description Anti-cheat quiz engine with atomic transaction locking, server-side grading,
 * live cohort percentile analytics, and idempotent certificate issuing.
 */
import prisma from "@/lib/prisma";
import crypto from "crypto";
import { createNotification } from "@/services/notification.service";
import { logStructuredEvent } from "@/lib/logger";

export async function startQuizAttempt(courseId: string, userId: string) {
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
    throw new Error(
      `PROGRESS_INSUFFICIENT: Need ${course.requiredCompletionPct}% completion to unlock test`
    );
  }

  if (course.quiz.questions.length === 0) {
    throw new Error("NO_QUESTIONS_FOUND");
  }

  const activeAttempt = await prisma.$transaction(async (tx) => {
    let existing = await tx.quizAttempt.findFirst({
      where: {
        quizId: course.quiz!.id,
        userId,
        submittedAt: null,
      },
      orderBy: { startedAt: "desc" },
    });

    if (existing) {
      const elapsedSec = (Date.now() - existing.startedAt.getTime()) / 1000;
      const maxSec = course.quiz!.timeLimitMinutes * 60 + 15;
      if (elapsedSec > maxSec) {
        await tx.quizAttempt.updateMany({
          where: { id: existing.id, submittedAt: null },
          data: {
            submittedAt: new Date(),
            scorePct: 0,
            passed: false,
          },
        });
        existing = null;
      }
    }

    if (!existing) {
      existing = await tx.quizAttempt.create({
        data: {
          quizId: course.quiz!.id,
          userId,
          startedAt: new Date(),
        },
      });
    }

    return existing;
  });

  const sanitizedQuestions = course.quiz.questions
    .map((q) => {
      let parsedOptions: string[] = [];
      try {
        parsedOptions = typeof q.options === "string" ? JSON.parse(q.options) : (q.options as string[]);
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

  if (!attempt || attempt.userId !== userId || attempt.quiz.courseId !== courseId) {
    throw new Error("INVALID_ATTEMPT");
  }

  if (attempt.submittedAt !== null) {
    throw new Error("ATTEMPT_ALREADY_SUBMITTED");
  }

  const elapsedSec = (Date.now() - attempt.startedAt.getTime()) / 1000;
  const maxSec = attempt.quiz.timeLimitMinutes * 60 + 15;
  if (elapsedSec > maxSec) {
    await prisma.quizAttempt.updateMany({
      where: { id: attempt.id, userId, submittedAt: null },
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

  // Atomically claim submission & mint certificate inside transaction to eliminate race conditions
  const { certificate, newlyMinted } = await prisma.$transaction(async (tx) => {
    const claimed = await tx.quizAttempt.updateMany({
      where: {
        id: attempt.id,
        userId,
        submittedAt: null,
      },
      data: {
        submittedAt: new Date(),
        scorePct,
        passed,
        answersJson: JSON.stringify(answers),
      },
    });

    if (claimed.count === 0) {
      throw new Error("ATTEMPT_ALREADY_SUBMITTED");
    }

    if (!passed) {
      return { certificate: null, newlyMinted: false };
    }

    const existingCert = await tx.certificate.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (existingCert) {
      return { certificate: existingCert, newlyMinted: false };
    }

    const part1 = crypto.randomBytes(2).toString("hex").toUpperCase();
    const part2 = crypto.randomBytes(2).toString("hex").toUpperCase();
    const certificateCode = `SL-2026-${part1}-${part2}`;

    const minted = await tx.certificate.create({
      data: {
        certificateCode,
        userId,
        courseId,
        scorePct,
      },
    });

    return { certificate: minted, newlyMinted: true };
  });

  if (newlyMinted && certificate) {
    try {
      await createNotification(userId, {
        title: "Official Verified Certificate Issued!",
        message: `Congratulations! You passed ${attempt.quiz.course.title} with a final score of ${scorePct}%. Your certificate ${certificate.certificateCode} is ready to view.`,
        type: "achievement",
        linkUrl: `/certificates/${certificate.id}`,
      });
    } catch (notifErr) {
      logStructuredEvent("warn", "CERTIFICATE_NOTIFICATION_FAILED", {
        courseId,
        error: notifErr instanceof Error ? notifErr.message : String(notifErr),
      });
    }
  }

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

  return {
    scorePct,
    passed,
    passingScorePct: attempt.quiz.course.passingScorePct,
    totalPoints,
    earnedPoints,
    breakdown,
    certificate,
    cohortStats: {
      rank,
      totalCandidates,
      percentile,
    },
  };
}
