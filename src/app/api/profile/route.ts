/**
 * @module src/app/api/profile/route.ts
 * @description Profile management API with tokenVersion revocation on password changes and cookie refresh.
 */
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  AUTH_COOKIE_NAME,
  getCurrentSession,
  invalidateUserSessionCache,
  signToken,
} from "@/lib/auth";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";

const profilePatchSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  headline: z.string().max(120).optional().nullable(),
  bio: z.string().max(600).optional().nullable(),
  isPublicProfile: z.boolean().optional(),
  currentPassword: z.string().min(1).max(128).optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required" } },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        headline: true,
        bio: true,
        isPublicProfile: true,
        emailVerified: true,
        emailVerifiedAt: true,
        createdAt: true,
        enrollments: {
          include: {
            course: {
              select: { id: true, title: true, batchTag: true, slug: true },
            },
          },
        },
        certificates: {
          include: {
            course: {
              select: { title: true, batchTag: true },
            },
          },
          orderBy: { issuedAt: "desc" },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    return handleApiError(error, "PROFILE_FETCH_ERROR", "Unable to load profile");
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
    const rawBody = await req.json();
    const parsed = profilePatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0]?.message || "Invalid profile input" },
        },
        { status: 400 }
      );
    }
    const { fullName, headline, bio, isPublicProfile, currentPassword, newPassword } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
        { status: 404 }
      );
    }

    const updateData: {
      fullName?: string;
      headline?: string | null;
      bio?: string | null;
      isPublicProfile?: boolean;
      passwordHash?: string;
      tokenVersion?: { increment: number };
    } = {};

    if (fullName && typeof fullName === "string" && fullName.trim().length >= 2) {
      updateData.fullName = fullName.trim();
    }
    if (headline !== undefined) {
      updateData.headline =
        typeof headline === "string" && headline.trim() ? headline.trim().slice(0, 120) : null;
    }
    if (bio !== undefined) {
      updateData.bio =
        typeof bio === "string" && bio.trim() ? bio.trim().slice(0, 600) : null;
    }
    if (typeof isPublicProfile === "boolean") {
      updateData.isPublicProfile = isPublicProfile;
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_PASSWORD", message: "Current password is required to set a new password" } },
          { status: 400 }
        );
      }

      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { success: false, error: { code: "WRONG_PASSWORD", message: "Current password does not match" } },
          { status: 400 }
        );
      }

      if (newPassword.length < 8 || newPassword.length > 128) {
        return NextResponse.json(
          { success: false, error: { code: "WEAK_PASSWORD", message: "New password must be between 8 and 128 characters" } },
          { status: 400 }
        );
      }

      updateData.passwordHash = await bcrypt.hash(newPassword, 12);
      // Revoke all other active sessions immediately on password change
      updateData.tokenVersion = { increment: 1 };
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        tokenVersion: true,
      },
    });

    await invalidateUserSessionCache(updatedUser.id);

    if (newPassword) {
      await recordAuditLog({
        actorId: updatedUser.id,
        actorEmail: updatedUser.email,
        action: "PASSWORD_ROTATE",
        targetType: "USER",
        targetId: updatedUser.id,
        metadata: { tokenVersion: updatedUser.tokenVersion },
        req,
      });
    }

    // Refresh current caller's JWT cookie with updated fullName and tokenVersion
    const freshToken = await signToken({
      sub: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role as "STUDENT" | "ADMIN",
      fullName: updatedUser.fullName,
      tokenVersion: updatedUser.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        role: updatedUser.role,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, freshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    return handleApiError(err, "UPDATE_ERROR", "Failed to update profile");
  }
}
