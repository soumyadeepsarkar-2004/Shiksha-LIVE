/**
 * @module src/lib/s3.ts
 * @description Zero-dependency AWS Signature V4 presigned PUT URL generator for AWS S3 and Cloudflare R2.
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
  mode: "s3" | "local";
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
 * Create a SigV4 presigned PUT URL for S3 or R2, valid for `expiresInSeconds`.
 */
export function createPresignedPutUrl(
  objectKey: string,
  contentType: string,
  expiresInSeconds: number = 300
): PresignedUploadTarget {
  const bucket = process.env.AWS_S3_BUCKET_NAME!;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY!;
  const region = process.env.AWS_REGION || "auto";
  const customEndpoint = process.env.AWS_S3_ENDPOINT?.replace(/\/$/, "");
  const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL?.replace(/\/$/, "");

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;

  let host: string;
  let canonicalUri: string;
  let baseUrl: string;

  if (customEndpoint) {
    const endpointUrl = new URL(customEndpoint);
    host = endpointUrl.host;
    canonicalUri = `/${encodeRfc3986Path(`${bucket}/${objectKey}`)}`;
    baseUrl = `${endpointUrl.protocol}//${host}${canonicalUri}`;
  } else {
    host = `${bucket}.s3.${region}.amazonaws.com`;
    canonicalUri = `/${encodeRfc3986Path(objectKey)}`;
    baseUrl = `https://${host}${canonicalUri}`;
  }

  const queryParams = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresInSeconds),
    "X-Amz-SignedHeaders": "content-type;host",
  });

  // Canonical query string requires lexicographical sorting by key
  const sortedEntries = Array.from(queryParams.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const canonicalQueryString = sortedEntries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\n`;
  const signedHeaders = "content-type;host";
  const canonicalRequest = [
    "PUT",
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

  const uploadUrl = `${baseUrl}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  const fileUrl = cdnUrl ? `${cdnUrl}/${objectKey}` : baseUrl;

  return {
    mode: "s3",
    method: "PUT",
    uploadUrl,
    fileUrl,
    key: objectKey,
    expiresInSeconds,
  };
}
