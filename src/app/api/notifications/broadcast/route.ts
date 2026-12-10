/**
 * @module src/app/api/notifications/broadcast/route.ts
 * @description Admin endpoint to broadcast real-time announcements to all cohort students.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { broadcastCohortNotification } from "@/services/notification.service";
import { handleApiError } from "@/lib/api-error";
import { isSafeExternalUrl } from "@/lib/security";

const broadcastSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  message: z.string().trim().min(2, "Message is required").max(1000),
  type: z.enum(["announcement", "system", "course", "reminder", "cohort"]).optional(),
  linkUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || val.startsWith("/") || isSafeExternalUrl(val),
      "Invalid link URL scheme"
    )
    .optional()
    .nullable(),
});

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, error: { code: "FORBIDDEN", message: "Admin authorization required" } },
      { status: 403 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = broadcastSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_INPUT",
            message: parsed.error.errors[0]?.message || "Title and message are required",
          },
        },
        { status: 400 }
      );
    }

    const result = await broadcastCohortNotification({
      title: parsed.data.title,
      message: parsed.data.message,
      type: parsed.data.type || "announcement",
      linkUrl: parsed.data.linkUrl || undefined,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    return handleApiError(err, "BROADCAST_ERROR", "Unable to broadcast notification");
  }
}
