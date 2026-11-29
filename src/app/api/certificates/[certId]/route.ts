/**
 * @module src/app/api/certificates/[certId]/route.ts
 * @description Retrieves canonical certificate details for printing and rendering.
 */
import { NextResponse } from "next/server";
import { getCertificate } from "@/services/certificate.service";

export async function GET(
  _req: Request,
  { params }: { params: { certId: string } }
) {
  try {
    const certificate = await getCertificate(params.certId);

    if (!certificate) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Certificate not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { certificate } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: "CERT_FETCH_ERROR", message: error.message } },
      { status: 500 }
    );
  }
}
