/**
 * @module src/lib/id-card-meta.ts
 * @description Client-safe symbolic tier resolvers, serial formatters, and OG meta-image
 * URL builders for SikshaLive ID Cards (kept strictly separate from server-only JWT signing).
 */

export type IdCardTheme = "forest" | "mint" | "sand";
export type IdCardLayout = "portrait" | "landscape";

export type ScholarPassTier =
  | "faculty"
  | "alumni"
  | "enrolled"
  | "registered";

export interface EnrolledCohortPassOption {
  courseId: string;
  courseTitle: string;
  batchTag: string;
  slug: string;
  deliveryMode: string;
  progressPct: number;
  completedAt: string | null;
  certificateCode?: string | null;
  scorePct?: number | null;
}

export function resolveScholarTier(input: {
  role?: string | null;
  enrollmentCount?: number;
  certificateCount?: number;
  selectedBatchTag?: string | null;
  cohortCertified?: boolean;
}): {
  tier: ScholarPassTier;
  tierLabel: string;
  headerSubtitle: string;
} {
  const certs = input.certificateCount ?? 0;
  const enrollments = input.enrollmentCount ?? 0;

  if (input.role === "ADMIN") {
    return {
      tier: "faculty",
      tierLabel: "FACULTY MENTOR",
      headerSubtitle: "VERIFIED FACULTY & MENTOR PASS",
    };
  }
  if (input.selectedBatchTag) {
    if (input.cohortCertified) {
      return {
        tier: "alumni",
        tierLabel: `CERTIFIED • ${input.selectedBatchTag}`,
        headerSubtitle: "VERIFIED COHORT GRADUATE PASS",
      };
    }
    return {
      tier: "enrolled",
      tierLabel: `COHORT • ${input.selectedBatchTag}`,
      headerSubtitle: "OFFICIAL COHORT SPECIALIST PASS",
    };
  }
  if (certs > 0) {
    return {
      tier: "alumni",
      tierLabel: certs === 1 ? "CERTIFIED ALUMNI" : `${certs}x CERTIFIED ALUMNI`,
      headerSubtitle: "VERIFIED ALUMNI CREDENTIAL PASS",
    };
  }
  if (enrollments > 0) {
    return {
      tier: "enrolled",
      tierLabel: enrollments === 1 ? "COHORT MEMBER" : `${enrollments} COHORTS ACTIVE`,
      headerSubtitle: "VERIFIED COHORT SCHOLAR PASS",
    };
  }
  return {
    tier: "registered",
    tierLabel: "VERIFIED SCHOLAR",
    headerSubtitle: "VERIFIED REGISTERED SCHOLAR PASS",
  };
}

export function computeScholarSerial(uid: string): string {
  return `SL-${uid.slice(-8).toUpperCase()}`;
}

export function buildVerifiedIdCardOgPath(input: {
  name: string;
  role: string;
  cohort: string;
  city?: string;
  serial: string;
  theme?: IdCardTheme;
  tierLabel?: string;
  verified?: boolean;
  passPath?: string;
}): string {
  const params = new URLSearchParams({
    type: "idcard",
    verified: input.verified ? "1" : "0",
    name: input.name.trim().slice(0, 44) || "Siksha Scholar",
    role: input.role.trim().slice(0, 36) || "Cohort Scholar",
    cohort: input.cohort.trim().slice(0, 26) || "COHORT 2026",
    city: (input.city || "Verified Digital Member").trim().slice(0, 36),
    serial: input.serial.trim().slice(0, 26) || "SL-2026",
    theme: input.theme || "forest",
    tier: (input.tierLabel || (input.verified ? "VERIFIED SCHOLAR" : "COMMUNITY PREVIEW")).slice(0, 28),
  });
  if (input.passPath) {
    params.set("fr", input.passPath.slice(0, 68));
  }
  return `/api/og?${params.toString()}`;
}
