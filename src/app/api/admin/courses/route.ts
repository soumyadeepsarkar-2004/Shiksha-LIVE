/**
 * @module src/app/api/admin/courses/route.ts
 * @description Creates a new course and scaffolds initial modules inside a transaction.
 */
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createCourseSchema } from "@/validations/course.schema";
import { createCourseWithModules } from "@/services/admin.service";
import { recordAuditLog } from "@/lib/audit";
import { handleApiError } from "@/lib/api-error";
import { generateCourseCoverAsset } from "@/lib/course-cover-ai";

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = createCourseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    let resolvedThumbnailUrl = parsed.data.thumbnailUrl ?? null;
    if (!resolvedThumbnailUrl) {
      try {
        const autoCover = await Promise.race([
          generateCourseCoverAsset({
            title: parsed.data.title,
            batchTag: parsed.data.batchTag,
            description: parsed.data.description,
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 6000)),
        ]);
        if (autoCover?.fileUrl) {
          resolvedThumbnailUrl = autoCover.fileUrl;
        }
      } catch {
        // Leave null so /api/course-cover clean artwork renders seamlessly
      }
    }

    const course = await createCourseWithModules({
      ...parsed.data,
      thumbnailUrl: resolvedThumbnailUrl,
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: "COURSE_CREATE",
      targetType: "COURSE",
      targetId: course.id,
      metadata: { title: course.title, slug: course.slug },
      req,
    });

    return NextResponse.json({ success: true, data: { course } }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "COURSE_CREATE_ERROR", "Unable to create course");
  }
}
