/**
 * @module src/app/api/notifications/route.ts
 * @description REST API for fetching, reading, and clearing persistent notifications.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  getUserNotifications,
  markNotificationRead,
  deleteNotification,
} from "@/services/notification.service";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }

    const notifications = await getUserNotifications(session.sub);
    return NextResponse.json({ success: true, data: notifications });
  } catch (err) {
    return handleApiError(err, "NOTIFICATIONS_FETCH_ERROR", "Unable to fetch notifications");
  }
}

export async function PATCH(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { id, all } = body;

    await markNotificationRead(session.sub, id, Boolean(all));
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, "UPDATE_ERROR", "Unable to update notification status");
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || undefined;
    const all = searchParams.get("all") === "true";

    await deleteNotification(session.sub, id, all);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, "DELETE_ERROR", "Unable to clear notifications");
  }
}
