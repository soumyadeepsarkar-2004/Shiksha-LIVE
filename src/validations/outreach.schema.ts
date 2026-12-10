/**
 * @module src/validations/outreach.schema.ts
 * @description Zod validation schemas for Sunday Masterclass RSVPs, Campus Ambassador applications, LiveEvent scheduling, and Opt-In Outreach campaigns.
 */
import { z } from "zod";

const optionalShortText = (max: number) =>
  z.string().trim().max(max).optional().nullable().or(z.literal(""));

export const eventRsvpSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  phoneWhatsapp: optionalShortText(24),
  collegeName: optionalShortText(120),
  semesterBranch: optionalShortText(100),
  eventId: z.string().trim().max(64).optional().nullable().or(z.literal("")),
  optInEmails: z.boolean().optional().default(true),
});

export const ambassadorApplicationSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.string().trim().email("Please enter a valid college or personal email").max(120),
  phoneWhatsapp: z
    .string()
    .trim()
    .min(8, "Please enter a valid WhatsApp / mobile number")
    .max(24),
  collegeName: z.string().trim().min(2, "Please enter your college or university name").max(120),
  semesterBranch: z.string().trim().min(2, "Please specify your year & branch").max(100),
  notes: optionalShortText(600),
  optInEmails: z.boolean().optional().default(true),
});

export const createLiveEventSchema = z.object({
  title: z.string().trim().min(4, "Event title must be at least 4 characters").max(140),
  eventType: z
    .enum(["SUNDAY_MASTERCLASS", "EXAM_SURVIVAL", "ORIENTATION"])
    .default("SUNDAY_MASTERCLASS"),
  speakerName: z.string().trim().min(2, "Speaker name required").max(80),
  description: z.string().trim().min(10, "Please provide a brief event summary").max(1200),
  scheduledAt: z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), {
    message: "Valid scheduled date & time is required",
  }),
  durationMin: z.coerce.number().int().min(15).max(360).default(60),
  meetingUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine((v) => !v || v.startsWith("https://"), {
      message: "Meeting link must start with https://",
    }),
  promoCouponCode: z.string().trim().max(32).optional().nullable(),
  targetCourseId: z.string().trim().max(64).optional().nullable(),
});

export const dispatchOutreachEmailSchema = z.object({
  audience: z.enum(["opt_in_leads", "event_rsvps", "all_verified_students"]),
  eventId: z.string().trim().max(64).optional().nullable(),
  subject: z.string().trim().min(4, "Email subject required").max(140),
  title: z.string().trim().min(4, "Email headline required").max(140),
  message: z.string().trim().min(10, "Email body must be at least 10 characters").max(3000),
  ctaPathOrUrl: z.string().trim().max(300).optional().nullable(),
  ctaLabel: z.string().trim().max(60).optional().nullable(),
});
