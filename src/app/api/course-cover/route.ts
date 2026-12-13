/**
 * @module src/app/api/course-cover/route.ts
 * @description Clean, edge-friendly, borderless 16:9 vector artwork endpoint for course thumbnails.
 * Zero baked text ensures zero clipping or overlapping badges across all card sizes.
 */
import { NextResponse } from "next/server";
import {
  renderCourseCoverSvg,
  type CoverThemeKey,
} from "@/lib/course-cover-artwork";

export const runtime = "edge";

const VALID_THEMES = new Set<CoverThemeKey>([
  "chemistry",
  "physics",
  "math",
  "code",
  "biology",
  "cohort",
]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "SikshaLive Cohort").slice(0, 120);
  const batchTag = (searchParams.get("batch") || "SIKSHA").slice(0, 50);
  const rawTheme = searchParams.get("theme") as CoverThemeKey | null;
  const seedRaw = Number.parseInt(searchParams.get("v") || "0", 10);

  const svg = renderCourseCoverSvg({
    title,
    batchTag,
    art: {
      ...(rawTheme && VALID_THEMES.has(rawTheme) ? { theme: rawTheme } : {}),
      ...(Number.isFinite(seedRaw) ? { seedOffset: Math.abs(seedRaw) % 1000 } : {}),
      palette: {
        bgStart: searchParams.get("c1") || undefined,
        bgMid: searchParams.get("c2") || undefined,
        bgEnd: searchParams.get("c3") || undefined,
        glowA: searchParams.get("ga") || undefined,
        accent: searchParams.get("ac") || undefined,
      },
    },
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
