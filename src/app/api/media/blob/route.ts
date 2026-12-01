/**
 * @module src/app/api/media/blob/route.ts
 * @description Controlled proxy for private Vercel Blob objects.
 * Thumbnails are served publicly with cache headers; course materials require ADMIN preview
 * (students access study materials strictly through enrollment-verified /api/learn/.../materials/...).
 */
import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { getCurrentSession } from "@/lib/auth";
import { isVercelBlobConfigured } from "@/lib/s3";

const SAFE_KEY_REGEX = /^(materials|thumbnails|videos)\/[a-zA-Z0-9._-]+$/;

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    if (!isVercelBlobConfigured()) {
      return NextResponse.json(
        { success: false, error: { code: "STORAGE_NOT_CONFIGURED", message: "Blob storage unavailable" } },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key") || "";

    if (!SAFE_KEY_REGEX.test(key) || key.includes("..")) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_KEY", message: "Invalid media key" } },
        { status: 400 }
      );
    }

    const isProtected = key.startsWith("materials/") || key.startsWith("videos/");
    if (isProtected) {
      const session = await getCurrentSession();
      if (!session || session.role !== "ADMIN") {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "FORBIDDEN",
              message: "Direct access to course handouts and videos is restricted; open from your enrolled classroom.",
            },
          },
          { status: 403 }
        );
      }
    }

    const rangeHeader = req.headers.get("range");
    const result = await get(key, {
      access: "private",
      headers: rangeHeader ? { Range: rangeHeader } : undefined,
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Media object not found" } },
        { status: 404 }
      );
    }

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Cache-Control": isProtected ? "private, no-store" : "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "MEDIA_READ_ERROR", message: "Unable to stream media object" } },
      { status: 500 }
    );
  }
}
