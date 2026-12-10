/**
 * @module src/app/api/security/altcha/route.ts
 * @description Issues short-lived HMAC-signed ALTCHA v2 Proof-of-Work challenges.
 */
import { createAltchaChallengeResponse } from "@/lib/altcha";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    return await createAltchaChallengeResponse(req);
  } catch (error) {
    return handleApiError(error, "ALTCHA_CHALLENGE_ERROR", "Unable to issue security challenge");
  }
}
