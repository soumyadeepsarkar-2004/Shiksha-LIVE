/**
 * @module src/app/api/learn/[courseId]/materials/[materialId]/route.ts
 * @description Enrollment-verified handout delivery endpoint.
 * Streams private Vercel Blob objects, mints short-lived SigV4 GET URLs for private S3/R2,
 * serves local dev uploads safely, or redirects external links.
 */
import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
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
  _req: Request,
  { params }: { params: { courseId: string; materialId: string } }
) {
  try {
    const session = await requireUser();

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.sub,
          courseId: params.courseId,
        },
      },
      select: { id: true },
    });

    if (!enrollment && session.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: { code: "FORBIDDEN", message: "Enrollment required to download course handouts" },
        },
        { status: 403 }
      );
    }

    const material = await prisma.lessonMaterial.findUnique({
      where: { id: params.materialId },
      include: {
        lessonItem: {
          include: {
            module: { select: { courseId: true } },
          },
        },
      },
    });

    if (!material || material.lessonItem.module.courseId !== params.courseId) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Handout not found in this course" } },
        { status: 404 }
      );
    }

    const safeName = material.fileName.replace(/["\r\n]/g, "_");
    const url = material.fileUrl;

    // 1. Vercel Blob private object (/api/media/blob?key=...)
    if (url.startsWith("/api/media/blob?")) {
      if (!isVercelBlobConfigured()) {
        return NextResponse.json(
          { success: false, error: { code: "STORAGE_NOT_CONFIGURED", message: "Blob storage unavailable" } },
          { status: 503 }
        );
      }
      const parsed = new URL(url, "http://localhost");
      const key = parsed.searchParams.get("key") || "";
      if (!key || key.includes("..")) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_KEY", message: "Invalid blob key" } },
          { status: 400 }
        );
      }

      const blobRes = await get(key, { access: "private" });
      if (!blobRes || blobRes.statusCode !== 200 || !blobRes.stream) {
        return NextResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Stored handout not found" } },
          { status: 404 }
        );
      }

      return new NextResponse(blobRes.stream, {
        status: 200,
        headers: {
          "Content-Type": material.mimeType || blobRes.blob.contentType || "application/octet-stream",
          "Content-Disposition": `inline; filename="${safeName}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // 2. Managed S3 / R2 object -> 120s short-lived SigV4 signed GET redirect
    const s3Key = extractS3ObjectKey(url);
    if (s3Key) {
      const signedGetUrl = createPresignedGetUrl(s3Key, 120);
      return NextResponse.redirect(signedGetUrl, { status: 302 });
    }

    // 3. Local dev uploads fallback (/uploads/...)
    if (url.startsWith("/uploads/")) {
      const relKey = url.replace(/^\/uploads\//, "");
      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
      const filePath = path.resolve(uploadsRoot, relKey);
      if (!filePath.startsWith(uploadsRoot + path.sep)) {
        return NextResponse.json(
          { success: false, error: { code: "INVALID_KEY", message: "Illegal file path" } },
          { status: 400 }
        );
      }

      const fileBytes = await readFile(filePath);
      return new NextResponse(new Uint8Array(fileBytes), {
        status: 200,
        headers: {
          "Content-Type": material.mimeType || "application/octet-stream",
          "Content-Disposition": `inline; filename="${safeName}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // 4. Verified external HTTPS link (blocks plain remote HTTP & SSRF targets)
    if (isSafeExternalUrl(url)) {
      return NextResponse.redirect(url, { status: 302 });
    }

    return NextResponse.json(
      { success: false, error: { code: "INVALID_URL", message: "Unsupported handout URL" } },
      { status: 400 }
    );
  } catch (error) {
    return handleApiError(error, "MATERIAL_ACCESS_ERROR", "Unable to deliver course handout");
  }
}
