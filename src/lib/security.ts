/**
 * @module src/lib/security.ts
 * @description Core defensive security helpers: SSRF URL checks, binary magic-byte validation,
 * and CSRF origin checks for state-changing requests.
 */

const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^0\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^::1$/,
  /^fc00:/i,
  /^fd[0-9a-f]{2}:/i,
  /^fe80:/i,
];

/**
 * Validates that an external URL uses HTTPS (or localhost HTTP in non-production)
 * and does not target loopback, link-local metadata, or private network addresses.
 */
export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    const hostname = parsed.hostname.toLowerCase();
    const isDev = process.env.NODE_ENV !== "production";

    if (parsed.protocol === "http:") {
      if (!isDev || (hostname !== "localhost" && hostname !== "127.0.0.1")) {
        return false;
      }
      return true;
    }

    if (parsed.protocol !== "https:") {
      return false;
    }

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal")
    ) {
      return false;
    }

    for (const pattern of PRIVATE_IP_PATTERNS) {
      if (pattern.test(hostname)) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Verifies uploaded binary buffer magic bytes match the declared extension
 * to defeat spoofed MIME/extension polyglot uploads.
 */
export function validateMagicBytes(bytes: Buffer, ext: string): boolean {
  if (bytes.length < 4) {
    return ext === ".txt" && bytes.length > 0;
  }

  switch (ext) {
    case ".pdf":
      return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
    case ".png":
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case ".jpg":
    case ".jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case ".webp":
      return (
        bytes.length >= 12 &&
        bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
        bytes.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case ".docx":
    case ".pptx":
      return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    case ".mp4":
    case ".mov":
      return bytes.length >= 12 && bytes.subarray(4, 8).toString("ascii") === "ftyp";
    case ".webm":
      return (
        bytes[0] === 0x1a &&
        bytes[1] === 0x45 &&
        bytes[2] === 0xdf &&
        bytes[3] === 0xa3
      );
    case ".txt": {
      // Reject binary NUL bytes inside plain text files
      const sample = bytes.subarray(0, Math.min(bytes.length, 1024));
      return !sample.includes(0x00);
    }
    default:
      return false;
  }
}

/**
 * Defense-in-depth CSRF check: when browsers send an Origin header on state-changing requests,
 * verify its host matches the request Host/X-Forwarded-Host.
 */
export function isSameOriginRequest(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      headers.get("x-forwarded-host") ||
      headers.get("host") ||
      ""
    )
      .split(",")[0]
      .trim()
      .toLowerCase();

    if (!requestHost) return false;
    return originHost === requestHost;
  } catch {
    return false;
  }
}
