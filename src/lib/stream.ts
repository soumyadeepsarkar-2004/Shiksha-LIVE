/**
 * @module src/lib/stream.ts
 * @description Generates RS256 signed Cloudflare Stream playback tokens for enrolled students.
 * Falls back cleanly to standard delivery URL when signing keys are not configured.
 */
import { SignJWT, importJWK, type JWK } from "jose";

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
 * Build the iframe playback URL for a Cloudflare Stream asset.
 */
export async function getStreamEmbedUrl(videoUid: string): Promise<string> {
  const token = await createSignedStreamToken(videoUid);
  if (token) {
    return `https://iframe.videodelivery.net/${token}`;
  }
  return `https://iframe.videodelivery.net/${encodeURIComponent(videoUid)}`;
}
