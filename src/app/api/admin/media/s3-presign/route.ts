/**
 * @module src/app/api/admin/media/s3-presign/route.ts
 * @description Generates presigned URL or direct upload metadata for S3/CloudFront assets.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { fileName, contentType, folder } = body;

    const cleanFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
    const targetFolder = folder === "thumbnails" ? "thumbnails" : "materials";
    const fileKey = `${targetFolder}/${Date.now()}-${cleanFileName}`;

    // CloudFront / Public URL simulation (or configured S3 CDN)
    const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL || "";
    const publicUrl = cdnUrl ? `${cdnUrl}/${fileKey}` : `/uploads/${fileKey}`;

    return NextResponse.json({
      success: true,
      data: {
        uploadUrl: `/api/admin/media/upload?key=${encodeURIComponent(fileKey)}`,
        fileUrl: publicUrl,
        key: fileKey,
      },
    });
  } catch (error: any) {
    const status = error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { success: false, error: { code: "UPLOAD_ERROR", message: error.message } },
      { status }
    );
  }
}
