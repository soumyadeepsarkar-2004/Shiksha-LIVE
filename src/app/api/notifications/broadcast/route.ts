/**
 * @module src/app/api/notifications/broadcast/route.ts
 * @description Admin endpoint to broadcast real-time announcements to all cohort students.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { broadcastCohortNotification } from "@/services/notification.service";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, error: { code: "FORBIDDEN", message: "Admin authorization required" } },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { title, message, type, linkUrl } = body;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_INPUT", message: "Title and message are required" } },
        { status: 400 }
      );
    }

    const result = await broadcastCohortNotification({
      title,
      message,
      type: type || "announcement",
      linkUrl,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: "BROADCAST_ERROR", message: err.message } },
      { status: 500 }
    );
  }
}
