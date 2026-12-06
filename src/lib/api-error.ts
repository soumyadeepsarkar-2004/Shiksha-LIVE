/**
 * @module src/lib/api-error.ts
 * @description Centralized API error mapper preventing raw internal/Prisma stack leaks.
 */
import { NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { logStructuredEvent } from "@/lib/logger";
import { captureServerException } from "@/lib/posthog-server";

const KNOWN_ERROR_MAP: Record<string, { status: number; code: string; message: string }> = {
  UNAUTHORIZED: {
    status: 401,
    code: "UNAUTHORIZED",
    message: "Authentication required",
  },
  FORBIDDEN: {
    status: 403,
    code: "FORBIDDEN",
    message: "You do not have permission to perform this action",
  },
  NOT_ENROLLED: {
    status: 403,
    code: "NOT_ENROLLED",
    message: "Active cohort enrollment required",
  },
  INVALID_ATTEMPT: {
    status: 400,
    code: "INVALID_ATTEMPT",
    message: "Invalid assessment attempt",
  },
  ATTEMPT_ALREADY_SUBMITTED: {
    status: 409,
    code: "ATTEMPT_ALREADY_SUBMITTED",
    message: "This assessment attempt has already been submitted",
  },
  TIME_LIMIT_EXCEEDED: {
    status: 400,
    code: "TIME_LIMIT_EXCEEDED",
    message: "Assessment time limit exceeded",
  },
  QUIZ_DISABLED: {
    status: 400,
    code: "QUIZ_DISABLED",
    message: "Assessment is not enabled for this course",
  },
  NO_QUESTIONS_FOUND: {
    status: 400,
    code: "NO_QUESTIONS_FOUND",
    message: "No questions are configured for this assessment",
  },
};

export function handleApiError(
  error: unknown,
  fallbackCode: string = "INTERNAL_ERROR",
  fallbackMessage: string = "An unexpected error occurred"
) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: unknown }).digest === "DYNAMIC_SERVER_USAGE"
  ) {
    throw error;
  }
  const msg = error instanceof Error ? error.message : String(error || "");
  const mapped = KNOWN_ERROR_MAP[msg];
  if (mapped) {
    return NextResponse.json(
      { success: false, error: { code: mapped.code, message: mapped.message } },
      { status: mapped.status }
    );
  }

  if (msg.startsWith("PROGRESS_INSUFFICIENT")) {
    return NextResponse.json(
      { success: false, error: { code: "PROGRESS_INSUFFICIENT", message: msg } },
      { status: 400 }
    );
  }

  // Log structured telemetry internally while hiding implementation details from clients
  logStructuredEvent("error", fallbackCode, {
    message: msg.slice(0, 300),
  });
  if (process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN) {
    Sentry.captureException(error, { tags: { code: fallbackCode } });
  }
  void captureServerException(error, { code: fallbackCode });

  return NextResponse.json(
    {
      success: false,
      error: { code: fallbackCode, message: fallbackMessage },
    },
    { status: 500 }
  );
}
