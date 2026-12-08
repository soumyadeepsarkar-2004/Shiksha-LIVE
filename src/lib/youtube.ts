/**
 * @module src/lib/youtube.ts
 * @description Strict parser and hardened privacy-enhanced (youtube-nocookie) embed builder
 * for single YouTube videos, livestreams, Shorts, and full YouTube playlists.
 */

export interface YouTubeSource {
  kind: "video" | "playlist";
  videoId?: string;
  playlistId?: string;
  startSec?: number;
  index?: number;
}

const YOUTUBE_VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const YOUTUBE_PLAYLIST_ID_RE = /^[a-zA-Z0-9_-]{10,64}$/;

const ALLOWED_YT_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
]);

function parseStartSeconds(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d+$/.test(trimmed)) {
    const val = Number.parseInt(trimmed, 10);
    return val > 0 && val < 86400 ? val : undefined;
  }
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(trimmed);
  if (!match) return undefined;
  const h = Number.parseInt(match[1] || "0", 10);
  const m = Number.parseInt(match[2] || "0", 10);
  const s = Number.parseInt(match[3] || "0", 10);
  const total = h * 3600 + m * 60 + s;
  return total > 0 && total < 86400 ? total : undefined;
}

/**
 * Parse a YouTube URL (watch, short link, live, shorts, embed, or playlist) into a validated descriptor.
 * Returns null for non-YouTube URLs or invalid IDs.
 */
export function parseYouTubeSource(rawInput: string | null | undefined): YouTubeSource | null {
  const trimmed = (rawInput || "").trim();
  if (!trimmed) return null;

  if (YOUTUBE_VIDEO_ID_RE.test(trimmed)) {
    return { kind: "video", videoId: trimmed };
  }

  let u: URL;
  try {
    u = new URL(trimmed);
  } catch {
    return null;
  }

  const host = u.hostname.toLowerCase();
  if (!ALLOWED_YT_HOSTS.has(host)) {
    return null;
  }

  const rawList = u.searchParams.get("list")?.trim() || "";
  const playlistId = YOUTUBE_PLAYLIST_ID_RE.test(rawList) ? rawList : undefined;
  const startSec =
    parseStartSeconds(u.searchParams.get("t")) ??
    parseStartSeconds(u.searchParams.get("start"));
  const rawIdx = u.searchParams.get("index");
  const index =
    rawIdx && /^\d+$/.test(rawIdx) ? Math.max(0, Number.parseInt(rawIdx, 10)) : undefined;

  let videoId: string | undefined;

  if (host === "youtu.be") {
    const candidate = u.pathname.replace(/^\/+/, "").split("/")[0] || "";
    if (YOUTUBE_VIDEO_ID_RE.test(candidate)) {
      videoId = candidate;
    }
  } else {
    const parts = u.pathname.replace(/^\/+/, "").split("/").filter(Boolean);
    if (parts[0] === "watch" || u.pathname === "/") {
      const v = u.searchParams.get("v")?.trim() || "";
      if (YOUTUBE_VIDEO_ID_RE.test(v)) videoId = v;
    } else if (parts[0] === "embed" || parts[0] === "live" || parts[0] === "shorts" || parts[0] === "v") {
      const candidate = parts[1] || "";
      if (candidate !== "videoseries" && YOUTUBE_VIDEO_ID_RE.test(candidate)) {
        videoId = candidate;
      }
    }
  }

  if (playlistId && !videoId) {
    return {
      kind: "playlist",
      playlistId,
      ...(startSec !== undefined ? { startSec } : {}),
      ...(index !== undefined ? { index } : {}),
    };
  }

  if (videoId) {
    return {
      kind: playlistId ? "playlist" : "video",
      videoId,
      ...(playlistId ? { playlistId } : {}),
      ...(startSec !== undefined ? { startSec } : {}),
      ...(index !== undefined ? { index } : {}),
    };
  }

  return null;
}

/**
 * Build a privacy-enhanced, hardened youtube-nocookie embed URL supporting both
 * individual videos and playlists.
 */
export function buildHardenedYouTubeEmbedUrl(
  source: YouTubeSource,
  options?: {
    origin?: string;
    controls?: 0 | 1;
    enableJsApi?: boolean;
  }
): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    playsinline: "1",
    disablekb: "1",
    controls: String(options?.controls ?? 0),
  });

  if (options?.enableJsApi !== false) {
    params.set("enablejsapi", "1");
  }
  if (options?.origin) {
    params.set("origin", options.origin);
  }
  if (source.playlistId) {
    params.set("listType", "playlist");
    params.set("list", source.playlistId);
  }
  if (source.index !== undefined) {
    params.set("index", String(source.index));
  }
  if (source.startSec !== undefined) {
    params.set("start", String(source.startSec));
  }

  const path = source.videoId ? `/embed/${source.videoId}` : "/embed/videoseries";
  return `https://www.youtube-nocookie.com${path}?${params.toString()}`;
}
