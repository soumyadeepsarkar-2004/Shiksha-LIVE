/**
 * @module src/lib/course-cover.ts
 * @description Resolves course cover/banner image URLs across custom uploads,
 * YouTube video thumbnails, and branded OpenGraph fallback graphics.
 */
import { parseYouTubeSource } from "./youtube";

export interface CourseCoverSource {
  title: string;
  batchTag?: string | null;
  durationLabel?: string | null;
  deliveryMode?: string | null;
  pricePaise?: number | null;
  thumbnailUrl?: string | null;
  fallbackVideoUrl?: string | null;
  youtubeVideoUrls?: Array<string | null | undefined>;
  modules?: Array<{
    lessons?: Array<{
      streamVideoUid?: string | null;
    }>;
  }>;
}

/**
 * Validates that a course thumbnail URL uses an allowed relative upload/media
 * path or an explicit HTTPS (or localhost HTTP) URL. Blank/null values return true
 * when empty check is handled by normalizeCourseThumbnailUrl.
 */
export function isValidCourseThumbnailUrl(raw: string | null | undefined): boolean {
  const trimmed = (raw || "").trim();
  if (!trimmed) return true;

  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/api/media/blob?") ||
    trimmed.startsWith("/api/course-cover?") ||
    trimmed.startsWith("/api/og?") ||
    trimmed.startsWith("/brand/")
  ) {
    return !trimmed.includes("..") && !/[\r\n]/.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return true;
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function normalizeCourseThumbnailUrl(raw: string | null | undefined): string | null {
  const trimmed = (raw || "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Extracts a reliable high-quality thumbnail URL (`hqdefault.jpg`) from any
 * supported YouTube video URL or 11-char video ID.
 */
export function extractYouTubeThumbnailUrl(rawInput: string | null | undefined): string | null {
  const source = parseYouTubeSource(rawInput);
  if (!source?.videoId) return null;
  return `https://img.youtube.com/vi/${source.videoId}/hqdefault.jpg`;
}

/**
 * Resolves the best available cover image URL for a course:
 * 1. Explicit Admin custom `thumbnailUrl` (uploaded banner or custom image URL)
 * 2. Automatic YouTube thumbnail from `fallbackVideoUrl`, `youtubeVideoUrls`, or curriculum lessons
 * 3. Clean, borderless 16:9 `/api/course-cover` topic artwork with zero cropped text
 */
export function resolveCourseCoverUrl(course: CourseCoverSource): string {
  const custom = normalizeCourseThumbnailUrl(course.thumbnailUrl);
  if (custom && isValidCourseThumbnailUrl(custom)) {
    return custom;
  }

  const candidateVideos: Array<string | null | undefined> = [
    course.fallbackVideoUrl,
    ...(course.youtubeVideoUrls || []),
    ...(course.modules?.flatMap((m) => (m.lessons || []).map((l) => l.streamVideoUid)) || []),
  ];

  for (const candidate of candidateVideos) {
    const ytThumb = extractYouTubeThumbnailUrl(candidate);
    if (ytThumb) return ytThumb;
  }

  const params = new URLSearchParams({
    title: (course.title || "SikshaLive Cohort").slice(0, 120),
    batch: (course.batchTag || "SIKSHA").slice(0, 50),
  });
  return `/api/course-cover?${params.toString()}`;
}
