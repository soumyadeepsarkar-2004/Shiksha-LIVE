/**
 * @module src/validations/quiz.schema.ts
 * @description Zod input schemas for quiz questions, quiz settings, and exam submissions.
 */
import { z } from "zod";

export const upsertQuizSettingsSchema = z.object({
  title: z.string().min(3, "Quiz title is required"),
  timeLimitMinutes: z.number().int().min(1).max(180).default(20),
  isEnabled: z.boolean().default(true),
});

export const createQuestionSchema = z.object({
  prompt: z.string().min(5, "Question prompt is required"),
  options: z.array(z.string().min(1, "Option cannot be empty")).length(4, "Exactly 4 options required"),
  correctIndex: z.number().int().min(0).max(3),
  points: z.number().int().min(1).default(1),
});

export const updateQuestionSchema = z.object({
  prompt: z.string().min(5).optional(),
  options: z.array(z.string().min(1)).length(4).optional(),
  correctIndex: z.number().int().min(0).max(3).optional(),
  points: z.number().int().min(1).optional(),
});

export const submitQuizSchema = z.object({
  attemptId: z.string().min(1),
  answers: z.record(z.string(), z.number().int()),
});
