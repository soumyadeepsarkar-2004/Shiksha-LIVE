/**
 * @module src/app/api/admin/media/upload/route.ts
 * @description Authenticated local/fallback binary upload handler for study handouts & thumbnails.
 * Validates admin authorization, path traversal, MIME allowlist, and 25MB size cap.
 */
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";
import { isServerlessRuntime, isVercelBlobConfigured } from "@/lib/s3";
import { validateMagicBytes } from "@/lib/security";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const SAFE_KEY_REGEX = /^(materials|thumbnails|videos)\/[a-zA-Z0-9._-]+$/;

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".txt",
  ".docx",
  ".pptx",
  ".mp4",
  ".webm",
  ".mov",
]);

export async function POST(req: Request) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key") || "";

    if (!SAFE_KEY_REGEX.test(key) || key.includes("..")) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_KEY", message: "Invalid upload object key" },
        },
        { status: 400 }
      );
    }

    const ext = path.extname(key).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_EXTENSION", message: `Disallowed file extension: ${ext}` },
        },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "MISSING_FILE", message: "Multipart 'file' field is required" },
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FILE_TOO_LARGE",
            message: "File must be between 1 byte and 25 MB",
          },
        },
        { status: 400 }
      );
    }

    const mimeType = file.type || "application/octet-stream";
    const bytes = Buffer.from(await file.arrayBuffer());

    if (!validateMagicBytes(bytes, ext)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_FILE_SIGNATURE",
            message: `Uploaded file content does not match the ${ext} extension`,
          },
        },
        { status: 400 }
      );
    }

    if (isVercelBlobConfigured()) {
      const blob = await put(key, bytes, {
        access: "private",
        contentType: mimeType,
        allowOverwrite: false,
      });

      return NextResponse.json(
        {
          success: true,
          data: {
            key: blob.pathname,
            fileUrl: `/api/media/blob?key=${encodeURIComponent(blob.pathname)}`,
            fileSizeBytes: file.size,
            mimeType,
          },
        },
        { status: 201 }
      );
    }

    if (isServerlessRuntime()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "STORAGE_NOT_CONFIGURED",
            message:
              "Ephemeral filesystem uploads are disabled on serverless production. Configure Vercel Blob or S3/R2.",
          },
        },
        { status: 503 }
      );
    }

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const destPath = path.resolve(uploadsRoot, key);
    if (!destPath.startsWith(uploadsRoot + path.sep)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "PATH_TRAVERSAL", message: "Illegal storage path" },
        },
        { status: 400 }
      );
    }

    await mkdir(path.dirname(destPath), { recursive: true });
    await writeFile(destPath, new Uint8Array(bytes));

    return NextResponse.json(
      {
        success: true,
        data: {
          key,
          fileUrl: `/uploads/${key}`,
          fileSizeBytes: file.size,
          mimeType,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    const status =
      error.message === "FORBIDDEN" ? 403 : error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      { success: false, error: { code: "UPLOAD_FAILED", message: error.message } },
      { status }
    );
  }
}
