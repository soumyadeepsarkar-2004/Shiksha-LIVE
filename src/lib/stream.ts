/**
 * @module src/lib/stream.ts
 * @description Resolves lesson video playback URLs across private Vercel Blob/S3 videos,
 * external HTTPS MP4/YouTube URLs, and RS256 signed Cloudflare Stream tokens.
 */
import { SignJWT, importJWK, type JWK } from "jose";
import { extractS3ObjectKey } from "@/lib/s3";
import { isSafeExternalUrl } from "@/lib/security";

export function isStreamSigningConfigured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID &&
      process.env.CLOUDFLARE_STREAM_SIGNING_JWK
  );
}

/**
 * Mint an RS256 signed Cloudflare Stream playback token (valid for 2 hours).
 * Returns null if signing credentials are not configured.
 */
export async function createSignedStreamToken(
  videoUid: string,
  expiresInSeconds: number = 7200
): Promise<string | null> {
  const keyId = process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID;
  const jwkBase64 = process.env.CLOUDFLARE_STREAM_SIGNING_JWK;

  if (!keyId || !jwkBase64 || !videoUid) {
    return null;
  }

  try {
    const jwkJson = Buffer.from(jwkBase64, "base64").toString("utf8");
    const jwk = JSON.parse(jwkJson) as JWK;
    const privateKey = await importJWK(jwk, "RS256");

    const nowSec = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({
      sub: videoUid,
      kid: keyId,
      exp: nowSec + expiresInSeconds,
      nbf: nowSec - 60,
      accessRules: [{ type: "any", action: "allow" }],
    })
      .setProtectedHeader({ alg: "RS256", kid: keyId })
      .sign(privateKey);

    return token;
  } catch (err) {
    console.warn("Cloudflare Stream RS256 token minting failed:", err);
    return null;
  }
}

/**
 * Normalize YouTube share links to embeddable URLs when supplied as external video URLs.
 */
function normalizeExternalVideoUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace(/^\//, "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
  } catch {
    return rawUrl;
  }
  return rawUrl;
}

/**
 * Build playback URL for a recorded lesson across Private Blob/S3, external video URLs, or Cloudflare Stream.
 */
export async function getStreamEmbedUrl(
  videoRef: string,
  context?: { courseId: string; lessonId: string }
): Promise<string> {
  if (videoRef.startsWith("/api/media/blob?") || extractS3ObjectKey(videoRef)) {
    if (context) {
      return `/api/learn/${context.courseId}/video/${context.lessonId}`;
    }
    return videoRef;
  }

  if (videoRef.startsWith("/uploads/")) {
    return videoRef;
  }

  if (videoRef.startsWith("https://") || videoRef.startsWith("http://")) {
    const normalized = normalizeExternalVideoUrl(videoRef);
    return isSafeExternalUrl(normalized) ? normalized : "";
  }

  const token = await createSignedStreamToken(videoRef);
  if (token) {
    return `https://iframe.videodelivery.net/${token}`;
  }
  return `https://iframe.videodelivery.net/${encodeURIComponent(videoRef)}`;
}
