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

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 }
    );
  }

  const notifications = await getUserNotifications(session.sub);
  return NextResponse.json({ success: true, data: notifications });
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
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: "UPDATE_ERROR", message: err.message } },
      { status: 400 }
    );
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
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: "DELETE_ERROR", message: err.message } },
      { status: 400 }
    );
  }
}
