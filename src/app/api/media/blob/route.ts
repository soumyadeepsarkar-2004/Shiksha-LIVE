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
import { handleApiError } from "@/lib/api-error";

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
    const resultStatus = result ? (result.statusCode as number) : 0;
    if (!result || (resultStatus !== 200 && resultStatus !== 206) || !result.stream) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Media object not found" } },
        { status: 404 }
      );
    }

    const headers = new Headers();
    const contentType = result.blob.contentType || "application/octet-stream";
    headers.set("Content-Type", contentType);
    headers.set("Cache-Control", isProtected ? "private, no-store" : "public, max-age=86400");
    headers.set("X-Content-Type-Options", "nosniff");
    if (contentType.toLowerCase().includes("svg")) {
      headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
    }
    const contentRange = result.headers?.get("content-range");
    const contentLength = result.headers?.get("content-length");
    const acceptRanges = result.headers?.get("accept-ranges");
    if (contentRange) headers.set("Content-Range", contentRange);
    if (contentLength) headers.set("Content-Length", contentLength);
    if (acceptRanges) headers.set("Accept-Ranges", acceptRanges);

    return new NextResponse(result.stream, {
      status: resultStatus === 206 || contentRange ? 206 : 200,
      headers,
    });
  } catch (error) {
    return handleApiError(error, "MEDIA_READ_ERROR", "Unable to stream media object");
  }
}
