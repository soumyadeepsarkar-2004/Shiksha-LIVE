/**
 * @module src/app/api/auth/me/route.ts
 * @description Returns active user session profile.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ success: true, data: { user: null } });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        emailVerified: true,
        emailVerifiedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, data: { user } });
  } catch (error) {
    return handleApiError(error, "SESSION_FETCH_ERROR", "Unable to verify session profile");
  }
}
