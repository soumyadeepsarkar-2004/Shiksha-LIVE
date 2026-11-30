/**
 * @module src/app/api/profile/route.ts
 * @description Profile management API for viewing and updating user credentials.
 */
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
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
    const body = await req.json();
    const { fullName, currentPassword, newPassword } = body;

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
        { status: 404 }
      );
    }

    const updateData: { fullName?: string; passwordHash?: string } = {};

    if (fullName && typeof fullName === "string" && fullName.trim().length >= 2) {
      updateData.fullName = fullName.trim();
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

      if (newPassword.length < 6) {
        return NextResponse.json(
          { success: false, error: { code: "WEAK_PASSWORD", message: "New password must be at least 6 characters" } },
          { status: 400 }
        );
      }

      updateData.passwordHash = await bcrypt.hash(newPassword, 12);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: { id: true, email: true, fullName: true, role: true },
    });

    return NextResponse.json({ success: true, data: updatedUser });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: "UPDATE_ERROR", message: err.message } },
      { status: 500 }
    );
  }
}
