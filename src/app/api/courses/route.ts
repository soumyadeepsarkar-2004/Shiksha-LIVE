/**
 * @module src/app/api/courses/route.ts
 * @description Retrieves filterable catalog of published courses.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") || undefined;
    const batchTag = searchParams.get("batch") || undefined;

    const session = await getCurrentSession();
    const courses = await getCatalogCourses(session?.sub, mode, batchTag);

    return NextResponse.json({ success: true, data: { courses } });
  } catch (error) {
    return handleApiError(error, "FETCH_ERROR", "Unable to retrieve course catalog");
  }
}
