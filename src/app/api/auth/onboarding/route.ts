/**
 * @module src/app/api/auth/onboarding/route.ts
 * @description Tracks first-time walkthrough completion per authenticated user account
 * so new Google OAuth or email accounts always receive the onboarding preview cleanly.
 */
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({
        success: true,
        data: { authenticated: false, userId: null, showTour: false },
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, onboardingSeenAt: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        authenticated: Boolean(user),
        userId: user?.id || null,
        showTour: Boolean(user && !user.onboardingSeenAt),
      },
    });
  } catch (error) {
    return handleApiError(error, "ONBOARDING_STATUS_ERROR", "Unable to check onboarding status");
  }
}

export async function POST() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }

    await prisma.user.updateMany({
      where: { id: session.sub, onboardingSeenAt: null },
      data: { onboardingSeenAt: new Date() },
    });

    return NextResponse.json({ success: true, data: { completed: true } });
  } catch (error) {
    return handleApiError(error, "ONBOARDING_SAVE_ERROR", "Unable to save onboarding state");
  }
}
