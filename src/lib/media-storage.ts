/**
 * @module src/lib/media-storage.ts
 * @description Shared server storage persistence helper for course media & covers
 * across Vercel Blob (production) and local public/uploads (development).
 */
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { isServerlessRuntime, isVercelBlobConfigured } from "@/lib/s3";

export interface StoredMediaResult {
  key: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

/**
 * Persists a validated Buffer/Uint8Array under the given safe key (e.g. `thumbnails/...`)
 * using Vercel Blob when configured, or `public/uploads` in local development.
 */
export async function persistMediaObject(params: {
  key: string;
  bytes: Buffer;
  mimeType: string;
  allowOverwrite?: boolean;
}): Promise<StoredMediaResult> {
  const { key, bytes, mimeType, allowOverwrite = false } = params;

  if (isVercelBlobConfigured()) {
    const blob = await put(key, bytes, {
      access: "private",
      contentType: mimeType,
      allowOverwrite,
    });

    return {
      key: blob.pathname,
      fileUrl: `/api/media/blob?key=${encodeURIComponent(blob.pathname)}`,
      fileSizeBytes: bytes.length,
      mimeType,
    };
  }

  if (isServerlessRuntime()) {
    throw new Error(
      "Ephemeral filesystem uploads are disabled on serverless production. Configure Vercel Blob or S3/R2."
    );
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const destPath = path.resolve(uploadsRoot, key);
  if (!destPath.startsWith(uploadsRoot + path.sep)) {
    throw new Error("Illegal storage path");
  }

  await mkdir(path.dirname(destPath), { recursive: true });
  await writeFile(destPath, new Uint8Array(bytes));

  return {
    key,
    fileUrl: `/uploads/${key}`,
    fileSizeBytes: bytes.length,
    mimeType,
  };
}
