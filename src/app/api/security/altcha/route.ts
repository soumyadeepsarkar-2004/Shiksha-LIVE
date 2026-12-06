/**
 * @module src/app/api/security/altcha/route.ts
 * @description Issues short-lived HMAC-signed ALTCHA v2 Proof-of-Work challenges.
 */
import { createAltchaChallengeResponse } from "@/lib/altcha";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return createAltchaChallengeResponse(req);
}
