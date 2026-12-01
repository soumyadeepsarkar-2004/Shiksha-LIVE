/**
 * @module src/app/api/admin/media/s3-presign/route.ts
 * @description Generates SigV4 presigned S3/R2 PUT URLs, Vercel Blob direct client upload tokens
 * (bypassing 4.5MB serverless limits for videos & large PDFs), or local dev targets.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { requireAdmin } from "@/lib/auth";
import {
  createPresignedPutUrl,
  isS3Configured,
  isServerlessRuntime,
  isVercelBlobConfigured,
} from "@/lib/s3";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const presignSchema = z.object({
  fileName: z.string().min(1).max(180),
  contentType: z.string().min(1).max(150).default("application/pdf"),
  folder: z.enum(["materials", "thumbnails", "videos"]).default("materials"),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = presignSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const { fileName, contentType, folder } = parsed.data;
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNSUPPORTED_MEDIA_TYPE",
            message: `Unsupported file type: ${contentType}`,
          },
        },
        { status: 400 }
      );
    }

    const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileKey = `${folder}/${Date.now()}-${cleanFileName}`;

    if (isS3Configured()) {
      const presigned = createPresignedPutUrl(fileKey, contentType, 300);
      return NextResponse.json({ success: true, data: presigned });
    }

    if (isVercelBlobConfigured()) {
      const clientToken = await generateClientTokenFromReadWriteToken({
        pathname: fileKey,
        allowedContentTypes: [contentType],
        maximumSizeInBytes: folder === "videos" ? 500 * 1024 * 1024 : 25 * 1024 * 1024,
        validUntil: Date.now() + 10 * 60 * 1000,
      });

      return NextResponse.json({
        success: true,
        data: {
          mode: "blob-client",
          method: "PUT",
          clientToken,
          uploadUrl: "/api/admin/media/upload",
          fileUrl: `/api/media/blob?key=${encodeURIComponent(fileKey)}`,
          key: fileKey,
          expiresInSeconds: 600,
        },
      });
    }

    if (isServerlessRuntime()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "STORAGE_NOT_CONFIGURED",
            message:
              "Persistent object storage (Vercel Blob or S3/R2) is required in serverless production.",
          },
        },
        { status: 503 }
      );
    }

    const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL?.replace(/\/$/, "") || "";
    const publicUrl = cdnUrl ? `${cdnUrl}/${fileKey}` : `/uploads/${fileKey}`;

    return NextResponse.json({
      success: true,
      data: {
        mode: "local",
        method: "POST",
        uploadUrl: `/api/admin/media/upload?key=${encodeURIComponent(fileKey)}`,
        fileUrl: publicUrl,
        key: fileKey,
        expiresInSeconds: 300,
      },
    });
  } catch (error: any) {
    const status =
      error.message === "FORBIDDEN" ? 403 : error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      { success: false, error: { code: "UPLOAD_ERROR", message: error.message } },
      { status }
    );
  }
}
