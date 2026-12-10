/**
 * @module src/app/api/learn/[courseId]/video/[lessonId]/route.ts
 * @description Enrollment-verified lecture video proxy supporting private Vercel Blob & S3 GET URLs.
 */
import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  createPresignedGetUrl,
  extractS3ObjectKey,
  isVercelBlobConfigured,
} from "@/lib/s3";
import { handleApiError } from "@/lib/api-error";
import { isSafeExternalUrl } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { courseId: string; lessonId: string } }
) {
  try {
    const session = await requireUser();

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.sub, courseId: params.courseId },
      },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Enrollment required to stream video" } },
        { status: 403 }
      );
    }

    const lesson = await prisma.lessonItem.findUnique({
      where: { id: params.lessonId },
      include: { module: { select: { courseId: true } } },
    });

    if (!lesson || lesson.module.courseId !== params.courseId || !lesson.streamVideoUid) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Video lesson not found" } },
        { status: 404 }
      );
    }

    const src = lesson.streamVideoUid;
    if (src.startsWith("/api/media/blob?")) {
      if (!isVercelBlobConfigured()) {
        return NextResponse.json(
          { success: false, error: { code: "STORAGE_NOT_CONFIGURED", message: "Blob storage unavailable" } },
          { status: 503 }
        );
      }

      const parsed = new URL(src, "http://localhost");
      const key = parsed.searchParams.get("key") || "";
      if (!key || key.includes("..")) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_KEY", message: "Invalid video key" } },
          { status: 400 }
        );
      }

      const rangeHeader = req.headers.get("range");
      const blobRes = await get(key, {
        access: "private",
        headers: rangeHeader ? { Range: rangeHeader } : undefined,
      });
      const blobStatus = blobRes ? (blobRes.statusCode as number) : 0;

      if (!blobRes || (blobStatus !== 200 && blobStatus !== 206) || !blobRes.stream) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Video asset not found" } },
          { status: 404 }
        );
      }

      const headers = new Headers();
      headers.set("Content-Type", blobRes.blob.contentType || "video/mp4");
      headers.set("Cache-Control", "private, no-store");
      headers.set("X-Content-Type-Options", "nosniff");
      const contentRange = blobRes.headers.get("content-range");
      const contentLength = blobRes.headers.get("content-length");
      const acceptRanges = blobRes.headers.get("accept-ranges");
      if (contentRange) headers.set("Content-Range", contentRange);
      if (contentLength) headers.set("Content-Length", contentLength);
      if (acceptRanges) headers.set("Accept-Ranges", acceptRanges);

      return new NextResponse(blobRes.stream, {
        status: blobStatus === 206 || contentRange ? 206 : 200,
        headers,
      });
    }

    const s3Key = extractS3ObjectKey(src);
    if (s3Key) {
      return NextResponse.redirect(createPresignedGetUrl(s3Key, 300), { status: 302 });
    }

    if (isSafeExternalUrl(src)) {
      return NextResponse.redirect(src, { status: 302 });
    }

    return NextResponse.json(
      { success: false, error: { code: "INVALID_VIDEO", message: "Unsupported video reference" } },
      { status: 400 }
    );
  } catch (error) {
    return handleApiError(error, "VIDEO_STREAM_ERROR", "Unable to stream lesson video");
  }
}
