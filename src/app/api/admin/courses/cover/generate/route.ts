/**
 * @module src/app/api/admin/courses/cover/generate/route.ts
 * @description Admin API endpoint to generate and store an AI course cover illustration
 * based on course topic, batch tag, and overview.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import { generateCourseCoverAsset } from "@/lib/course-cover-ai";

const generateCoverSchema = z.object({
  title: z.string().trim().min(2, "Enter a course title first").max(150),
  batchTag: z.string().trim().max(60).optional().nullable(),
  description: z.string().trim().max(1500).optional().nullable(),
  variationSeed: z.number().int().min(0).max(10000).optional(),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json().catch(() => null);
    const parsed = generateCoverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const result = await generateCourseCoverAsset({
      title: parsed.data.title,
      batchTag: parsed.data.batchTag,
      description: parsed.data.description,
      variationSeed: parsed.data.variationSeed,
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "AI_COVER_GENERATE_ERROR", "Unable to generate course cover");
  }
}
