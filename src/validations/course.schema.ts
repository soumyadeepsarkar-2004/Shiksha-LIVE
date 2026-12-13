/**
 * @module src/validations/course.schema.ts
 * @description Zod input schemas for course creation, updating, and Teams live schedule.
 */
import { z } from "zod";
import { isSafeExternalUrl } from "@/lib/security";
import {
  isValidCourseThumbnailUrl,
  normalizeCourseThumbnailUrl,
} from "@/lib/course-cover";

const safeHttpUrl = z
  .string()
  .url("Valid HTTPS URL is required")
  .refine((u) => isSafeExternalUrl(u), "URL must use HTTPS or safe local origin");

const courseThumbnailSchema = z
  .string()
  .max(1000, "Cover image URL is too long")
  .refine(
    (u) => isValidCourseThumbnailUrl(u),
    "Cover image must be a valid https:// URL or uploaded thumbnail"
  )
  .transform((u) => normalizeCourseThumbnailUrl(u));

export const createCourseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  batchTag: z.string().min(2, "Batch tag is required (e.g. LAKSHYA 2026)").max(50),
  durationLabel: z.string().trim().max(60, "Duration label must be 60 characters or fewer").optional().nullable(),
  deliveryMode: z.enum(["TEAMS_ONLY", "RECORDED_AND_LIVE"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  thumbnailUrl: courseThumbnailSchema.optional().nullable(),
  passingScorePct: z.number().int().min(1).max(100).default(70),
  requiredCompletionPct: z.number().int().min(1).max(100).default(100),
  minVideoWatchPct: z.number().int().min(1).max(100).optional().nullable(),
  pricePaise: z.number().int().min(0).max(50_000_000).default(0),
  moduleCount: z.number().int().min(1).max(20).default(3),
});

export const updateCourseSchema = z.object({
  title: z.string().min(3).max(150).optional(),
  batchTag: z.string().min(2).max(50).optional(),
  durationLabel: z.string().trim().max(60, "Duration label must be 60 characters or fewer").optional().nullable(),
  deliveryMode: z.enum(["TEAMS_ONLY", "RECORDED_AND_LIVE"]).optional(),
  description: z.string().min(10).optional(),
  thumbnailUrl: courseThumbnailSchema.optional().nullable(),
  passingScorePct: z.number().int().min(1).max(100).optional(),
  requiredCompletionPct: z.number().int().min(1).max(100).optional(),
  minVideoWatchPct: z.number().int().min(1).max(100).optional().nullable(),
  pricePaise: z.number().int().min(0).max(50_000_000).optional(),
  isPublished: z.boolean().optional(),
});

export const teamsScheduleSchema = z.object({
  sessionTitle: z.string().min(3, "Session title is required"),
  teamsMeetingUrl: safeHttpUrl,
  scheduledAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true),
  notes: z.string().optional().nullable(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type TeamsScheduleInput = z.infer<typeof teamsScheduleSchema>;
