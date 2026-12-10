/**
 * @module src/validations/lesson.schema.ts
 * @description Zod input schemas for curriculum modules, lesson items, and reordering.
 */
import { z } from "zod";
import { isSafeExternalUrl } from "@/lib/security";

const safeOptionalHref = z
  .string()
  .trim()
  .refine((u) => !u || u.startsWith("/") || isSafeExternalUrl(u), "Unsafe URL protocol rejected")
  .optional()
  .nullable();

const safeMaterialUrl = z
  .string()
  .trim()
  .refine((u) => u.startsWith("/") || isSafeExternalUrl(u), "Invalid material URL scheme");

export const createModuleSchema = z.object({
  title: z.string().min(2, "Module title must be at least 2 characters"),
  description: z.string().optional().nullable(),
});

export const updateModuleSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
});

export const reorderModulesSchema = z.object({
  orderedModuleIds: z.array(z.string()).min(1),
});

const lessonMaterialSchema = z.object({
  fileName: z.string(),
  fileUrl: safeMaterialUrl,
  fileSizeBytes: z.number().int(),
  mimeType: z.string(),
});

export const createLessonSchema = z.object({
  title: z.string().min(2, "Lesson title is required"),
  type: z.enum(["VIDEO", "TEAMS_SESSION", "STUDY_MATERIAL"]),
  contentMarkdown: z.string().optional().nullable(),
  streamVideoUid: z.string().optional().nullable(),
  videoDurationSec: z.number().int().min(0).max(86400).optional().nullable(),
  minVideoWatchPct: z.number().int().min(0).max(100).optional().nullable(),
  teamsJoinUrl: safeOptionalHref,
  teamsSessionAt: z.string().datetime().optional().nullable(),
  materials: z.array(lessonMaterialSchema).optional(),
});

export const updateLessonSchema = z.object({
  title: z.string().min(2).optional(),
  type: z.enum(["VIDEO", "TEAMS_SESSION", "STUDY_MATERIAL"]).optional(),
  contentMarkdown: z.string().optional().nullable(),
  streamVideoUid: z.string().optional().nullable(),
  videoDurationSec: z.number().int().min(0).max(86400).optional().nullable(),
  minVideoWatchPct: z.number().int().min(0).max(100).optional().nullable(),
  teamsJoinUrl: safeOptionalHref,
  teamsSessionAt: z.string().datetime().optional().nullable(),
  materials: z.array(lessonMaterialSchema).optional(),
});

export const reorderLessonsSchema = z.object({
  targetModuleId: z.string(),
  orderedLessonIds: z.array(z.string()).min(1),
});
