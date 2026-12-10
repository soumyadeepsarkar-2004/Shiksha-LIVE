/**
 * @module src/lib/stream.ts
 * @description Resolves lesson video playback URLs across private Vercel Blob/S3 videos,
 * external HTTPS MP4/YouTube URLs, and RS256 signed Cloudflare Stream tokens.
 */
import { SignJWT, importJWK, type JWK } from "jose";
import { extractS3ObjectKey } from "@/lib/s3";
import { isSafeExternalUrl } from "@/lib/security";
import { buildHardenedYouTubeEmbedUrl, parseYouTubeSource } from "@/lib/youtube";
import { logStructuredEvent } from "@/lib/logger";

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
    logStructuredEvent("warn", "STREAM_TOKEN_MINT_FAILED", {
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

/**
 * Normalize YouTube video and playlist links into privacy-enhanced nocookie embeds.
 */
function normalizeExternalVideoUrl(rawUrl: string): string {
  const parsedYt = parseYouTubeSource(rawUrl);
  if (parsedYt) {
    const appOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
    return buildHardenedYouTubeEmbedUrl(parsedYt, {
      origin: appOrigin || undefined,
      controls: 0,
      enableJsApi: true,
    });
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
