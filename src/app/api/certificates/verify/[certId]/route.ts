/**
 * @module src/app/api/certificates/verify/[certId]/route.ts
 * @description Public credential verification endpoint for employers and institutions.
 */
import { NextResponse } from "next/server";
import { verifyCertificate } from "@/services/certificate.service";

export async function GET(
  _req: Request,
  { params }: { params: { certId: string } }
) {
  try {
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
