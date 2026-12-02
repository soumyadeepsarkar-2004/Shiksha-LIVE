/**
 * @module src/app/api/certificates/[certId]/route.ts
 * @description Retrieves canonical certificate details for printing and rendering.
 */
import { NextResponse } from "next/server";
import { getCertificate } from "@/services/certificate.service";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";

export async function GET(
  req: Request,
  { params }: { params: { certId: string } }
) {
  try {
    const clientIp = getClientIp(req);
    const rl = await checkRateLimitAsync(`cert:get:${clientIp}`, 30, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many certificate lookups. Please wait a minute." } },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const certificate = await getCertificate(params.certId);

    if (!certificate) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Certificate not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { certificate } });
  } catch (error) {
    return handleApiError(error, "CERT_FETCH_ERROR", "Unable to retrieve certificate");
  }
}
