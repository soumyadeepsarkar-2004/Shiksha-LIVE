/**
 * @module src/app/api/auth/me/route.ts
 * @description Returns active user session profile.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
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
}
