/**
 * @module src/lib/s3.ts
 * @description Cloud storage helpers: zero-dependency AWS SigV4 presigned PUT/GET URLs (S3 / R2)
 * plus Vercel Blob detection and serverless fail-closed guards.
 */
import crypto from "crypto";

function sha256Hex(data: string): string {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeRfc3986Path(pathStr: string): string {
  return pathStr
    .split("/")
    .map((segment) =>
      encodeURIComponent(segment).replace(
        /[!'()*]/g,
        (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
      )
    )
    .join("/");
}

export interface PresignedUploadTarget {
  mode: "s3" | "blob" | "local";
  method: "PUT" | "POST";
  uploadUrl: string;
  fileUrl: string;
  key: string;
  expiresInSeconds: number;
}

/**
 * Check whether S3 / R2 credentials are configured in the environment.
 */
export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_S3_BUCKET_NAME &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
  );
}

/**
 * Check whether Vercel Blob storage token is configured.
 */
export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/**
 * Detect read-only/ephemeral serverless hosting where local disk uploads must be rejected.
 */
export function isServerlessRuntime(): boolean {
  return process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function resolveS3Endpoint(objectKey: string) {
  const bucket = process.env.AWS_S3_BUCKET_NAME!;
  const region = process.env.AWS_REGION || "auto";
  const customEndpoint = process.env.AWS_S3_ENDPOINT?.replace(/\/$/, "");
  const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL?.replace(/\/$/, "");

  if (customEndpoint) {
    const endpointUrl = new URL(customEndpoint);
    const host = endpointUrl.host;
    const canonicalUri = `/${encodeRfc3986Path(`${bucket}/${objectKey}`)}`;
    const baseUrl = `${endpointUrl.protocol}//${host}${canonicalUri}`;
    return { bucket, region, host, canonicalUri, baseUrl, cdnUrl };
  }

  const host = `${bucket}.s3.${region}.amazonaws.com`;
  const canonicalUri = `/${encodeRfc3986Path(objectKey)}`;
  const baseUrl = `https://${host}${canonicalUri}`;
  return { bucket, region, host, canonicalUri, baseUrl, cdnUrl };
}

function signS3Request(
  method: "PUT" | "GET",
  objectKey: string,
  expiresInSeconds: number,
  contentType?: string
) {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY!;
  const { region, host, canonicalUri, baseUrl, cdnUrl } = resolveS3Endpoint(objectKey);

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;

  const signedHeaders = contentType ? "content-type;host" : "host";
  const canonicalHeaders = contentType
    ? `content-type:${contentType}\nhost:${host}\n`
    : `host:${host}\n`;

  const queryParams = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresInSeconds),
    "X-Amz-SignedHeaders": signedHeaders,
  });

  const sortedEntries = Array.from(queryParams.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const canonicalQueryString = sortedEntries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  return {
    signedUrl: `${baseUrl}?${canonicalQueryString}&X-Amz-Signature=${signature}`,
    fileUrl: cdnUrl ? `${cdnUrl}/${objectKey}` : baseUrl,
  };
}

/**
 * Create a SigV4 presigned PUT URL for S3 or R2, valid for `expiresInSeconds`.
 */
export function createPresignedPutUrl(
  objectKey: string,
  contentType: string,
  expiresInSeconds: number = 300
): PresignedUploadTarget {
  const { signedUrl, fileUrl } = signS3Request("PUT", objectKey, expiresInSeconds, contentType);
  return {
    mode: "s3",
    method: "PUT",
    uploadUrl: signedUrl,
    fileUrl,
    key: objectKey,
    expiresInSeconds,
  };
}

/**
 * Create a short-lived SigV4 presigned GET URL for private S3/R2 handouts.
 */
export function createPresignedGetUrl(
  objectKey: string,
  expiresInSeconds: number = 120
): string {
  return signS3Request("GET", objectKey, expiresInSeconds).signedUrl;
}

/**
 * Extract managed S3 object key when a stored material URL points to the configured bucket/CDN.
 */
export function extractS3ObjectKey(fileUrl: string): string | null {
  if (!isS3Configured() || !fileUrl.startsWith("http")) return null;
  try {
    const parsed = new URL(fileUrl);
    const bucket = process.env.AWS_S3_BUCKET_NAME!;
    const region = process.env.AWS_REGION || "auto";
    const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL?.replace(/\/$/, "");
    const customEndpoint = process.env.AWS_S3_ENDPOINT?.replace(/\/$/, "");

    if (cdnUrl && fileUrl.startsWith(`${cdnUrl}/`)) {
      return decodeURIComponent(fileUrl.slice(cdnUrl.length + 1));
    }
    if (customEndpoint && fileUrl.startsWith(`${customEndpoint}/${bucket}/`)) {
      return decodeURIComponent(fileUrl.slice(`${customEndpoint}/${bucket}/`.length));
    }
    if (parsed.hostname === `${bucket}.s3.${region}.amazonaws.com`) {
      return decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    }
  } catch {
    return null;
  }
  return null;
}
