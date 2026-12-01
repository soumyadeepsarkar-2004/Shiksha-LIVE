/**
 * @module src/lib/badges.ts
 * @description Computes verified SikshaLive scholar achievement badges strictly from persisted database milestones.
 */

export interface ScholarBadge {
  id: string;
  title: string;
  subtitle: string;
  tier: "gold" | "emerald" | "sky" | "indigo";
  certificateCode?: string;
}

export function computeScholarBadges(input: {
  enrollments: Array<{ progressPct: number; course: { title: string; batchTag: string } }>;
  certificates: Array<{
    certificateCode: string;
    scorePct: number;
    course: { title: string; batchTag: string };
  }>;
  resolvedDoubtsCount?: number;
}): ScholarBadge[] {
  const badges: ScholarBadge[] = [];

  for (const cert of input.certificates) {
    badges.push({
      id: `grad-${cert.certificateCode}`,
      title: `Certified: ${cert.course.batchTag}`,
      subtitle: `${cert.course.title} (${cert.scorePct}% Exam Score)`,
      tier: cert.scorePct >= 90 ? "gold" : "emerald",
      certificateCode: cert.certificateCode,
    });
  }

  const honorsCerts = input.certificates.filter((c) => c.scorePct >= 90);
  if (honorsCerts.length > 0) {
    badges.push({
      id: "honors-distinction",
      title: "Academic Honors (90%+)",
      subtitle: `Achieved distinction score in ${honorsCerts.length} proctored exam${honorsCerts.length > 1 ? "s" : ""}`,
      tier: "gold",
    });
  }

  const completedCourses = input.enrollments.filter((e) => e.progressPct >= 100);
  if (completedCourses.length > 0) {
    badges.push({
      id: "cohort-finisher",
      title: "100% Milestone Finisher",
      subtitle: `Completed full syllabus across ${completedCourses.length} cohort${completedCourses.length > 1 ? "s" : ""}`,
      tier: "sky",
    });
  }

  if (input.enrollments.length > 0) {
    badges.push({
      id: "active-scholar",
      title: "Verified SikshaLive Scholar",
      subtitle: `Enrolled across ${input.enrollments.length} live cohort${input.enrollments.length > 1 ? "s" : ""}`,
      tier: "indigo",
    });
  }

  return badges;
}
