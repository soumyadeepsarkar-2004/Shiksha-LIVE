/**
 * @module src/lib/id-card-pass.ts
 * @description Server-only tamper-proof JWT signing and verification for Verified Registered
 * Scholar ID Cards (/pass/[token]).
 */
import { SignJWT, jwtVerify } from "jose";
import {
  buildVerifiedIdCardOgPath,
  computeScholarSerial,
  resolveScholarTier,
  type IdCardLayout,
  type IdCardTheme,
  type ScholarPassTier,
} from "@/lib/id-card-meta";

export {
  buildVerifiedIdCardOgPath,
  computeScholarSerial,
  resolveScholarTier,
  type IdCardLayout,
  type IdCardTheme,
  type ScholarPassTier,
};

export interface IdCardPassPayload {
  uid: string;
  fullName: string;
  roleTitle: string;
  cohortTag: string;
  courseId?: string;
  courseTitle?: string;
  cityLabel: string;
  theme: IdCardTheme;
  layout: IdCardLayout;
  serialCode: string;
  tier: ScholarPassTier;
  tierLabel: string;
  certCount: number;
  enrollmentCount: number;
}

function getSigningSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error("FATAL: JWT_SECRET must be set to sign verified ID passes.");
  }
  return new TextEncoder().encode(secret);
}

export async function signIdCardPassToken(payload: IdCardPassPayload): Promise<string> {
  return await new SignJWT({ ...payload, kind: "siksha_id_pass_v1" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(getSigningSecret());
}

export async function verifyIdCardPassToken(token: string): Promise<IdCardPassPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSigningSecret());
    if (
      payload.kind !== "siksha_id_pass_v1" ||
      typeof payload.uid !== "string" ||
      typeof payload.fullName !== "string" ||
      typeof payload.serialCode !== "string"
    ) {
      return null;
    }

    const theme: IdCardTheme =
      payload.theme === "mint" || payload.theme === "sand" ? payload.theme : "forest";
    const layout: IdCardLayout =
      payload.layout === "landscape" ? "landscape" : "portrait";

    return {
      uid: payload.uid,
      fullName: payload.fullName,
      roleTitle: typeof payload.roleTitle === "string" ? payload.roleTitle : "Cohort Scholar",
      cohortTag: typeof payload.cohortTag === "string" ? payload.cohortTag : "COHORT 2026",
      courseId: typeof payload.courseId === "string" ? payload.courseId : undefined,
      courseTitle: typeof payload.courseTitle === "string" ? payload.courseTitle : undefined,
      cityLabel: typeof payload.cityLabel === "string" ? payload.cityLabel : "Verified Member",
      theme,
      layout,
      serialCode: payload.serialCode,
      tier:
        payload.tier === "faculty" ||
        payload.tier === "alumni" ||
        payload.tier === "enrolled"
          ? payload.tier
          : "registered",
      tierLabel:
        typeof payload.tierLabel === "string" ? payload.tierLabel : "VERIFIED SCHOLAR",
      certCount: typeof payload.certCount === "number" ? payload.certCount : 0,
      enrollmentCount:
        typeof payload.enrollmentCount === "number" ? payload.enrollmentCount : 0,
    };
  } catch {
    return null;
  }
}
