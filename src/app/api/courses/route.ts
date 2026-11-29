/**
 * @module src/app/api/courses/route.ts
 * @description Retrieves filterable catalog of published courses.
 */
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getCatalogCourses } from "@/services/course.service";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") || undefined;
    const batchTag = searchParams.get("batch") || undefined;

    const session = await getCurrentSession();
    const courses = await getCatalogCourses(session?.sub, mode, batchTag);

    return NextResponse.json({ success: true, data: { courses } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: "FETCH_ERROR", message: error.message } },
      { status: 500 }
    );
  }
}
