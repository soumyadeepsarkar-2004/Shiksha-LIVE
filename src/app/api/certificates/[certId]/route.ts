/**
 * @module src/app/api/certificates/[certId]/route.ts
 * @description Retrieves canonical certificate details for printing and rendering.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getCertificate } from "@/services/certificate.service";
import { handleApiError } from "@/lib/api-error";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";

export async function GET(
  req: Request,
  { params }: { params: { certId: string } }
) {
  try {
    const session = await requireUser();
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

    if (certificate.userId !== session.sub && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "You do not have permission to view this certificate" } },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: { certificate } });
  } catch (error) {
    return handleApiError(error, "CERT_FETCH_ERROR", "Unable to retrieve certificate");
  }
}
