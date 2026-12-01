/**
 * @module src/app/api/certificates/verify/[certId]/route.ts
 * @description Public credential verification endpoint for employers and institutions.
 */
import { NextResponse } from "next/server";
import { verifyCertificate } from "@/services/certificate.service";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limiter";

export async function GET(
  req: Request,
  { params }: { params: { certId: string } }
) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = await checkRateLimitAsync(`verify:${clientIp}`, 30, 60000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many verification lookups. Retry in ${rateCheck.retryAfterSeconds}s.`,
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const verifiedData = await verifyCertificate(params.certId);

    if (!verifiedData) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_CREDENTIAL", message: "No authentic credential found with this ID" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: verifiedData });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: "VERIFICATION_ERROR", message: error.message } },
      { status: 500 }
    );
  }
}
