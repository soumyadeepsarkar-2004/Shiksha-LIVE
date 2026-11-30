/**
 * @module tests/journey-audit.ts
 * @description Comprehensive automated simulation of Student and Admin journeys against live server.
 */
import { signToken } from "../src/lib/auth";

async function runJourneyAudit() {
  console.log("==================================================");
  console.log("   SIKSHALIVE DUAL-PORTAL END-TO-END JOURNEY TEST ");
  console.log("==================================================");

  const BASE_URL = "http://localhost:3000";

  // 1. Public Surface Integrity
  console.log("\n[STAGE 1] Testing Public Surfaces & Home Page...");
  const homeRes = await fetch(`${BASE_URL}/`);
  if (!homeRes.ok) throw new Error(`Home page failed: ${homeRes.status}`);
  const homeHtml = await homeRes.text();
  if (homeHtml.includes("Admin Studio") || homeHtml.includes("/admin/courses")) {
    throw new Error("SECURITY REGRESSION: Admin studio leaked on public homepage!");
  }
  console.log("  ✓ Home page is responsive (200 OK) with 0 admin leaks");

  const catalogRes = await fetch(`${BASE_URL}/courses`);
  if (!catalogRes.ok) throw new Error(`Catalog failed: ${catalogRes.status}`);
  console.log("  ✓ Course Catalog is responsive (200 OK)");

  // 2. Strict Security RBAC Checks
  console.log("\n[STAGE 2] Testing Edge RBAC Security Invariants...");
  const unauthAdminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  if (unauthAdminRes.status !== 307) {
    throw new Error(`Expected 307 redirect for unauthenticated /admin, got ${unauthAdminRes.status}`);
  }
  console.log("  ✓ Unauthenticated visitor to /admin correctly redirected (307)");

  // 3. Student Session Journey
  console.log("\n[STAGE 3] Simulating Student Portal Journey...");
  const studentToken = await signToken({
    sub: "student-journey-test-id",
    role: "STUDENT",
    fullName: "Aarav Sharma",
    email: "student@sikshalive.in",
  });

  const studentHeaders = { Cookie: `siksha_session=${studentToken}` };

  // Student attempts /admin (must be bounced to dashboard)
  const studentAdminRes = await fetch(`${BASE_URL}/admin`, {
    headers: studentHeaders,
    redirect: "manual",
  });
  if (studentAdminRes.status !== 307) {
    throw new Error(`Expected 307 redirect for student accessing /admin, got ${studentAdminRes.status}`);
  }
  console.log("  ✓ Student blocked from /admin and redirected to dashboard");

  // Student visits dashboard
  const studentDashRes = await fetch(`${BASE_URL}/dashboard`, { headers: studentHeaders });
  if (!studentDashRes.ok) throw new Error(`Student dashboard failed: ${studentDashRes.status}`);
  const dashHtml = await studentDashRes.text();
  if (!dashHtml.includes("Cohort Mastery &amp; Consistency Arena") && !dashHtml.includes("Cohort Mastery & Consistency Arena")) {
    throw new Error("Student dashboard missing Mastery & Consistency Arena!");
  }
  console.log("  ✓ Student dashboard accessible with Cohort Mastery & Consistency Arena");

  // Student visits profile & settings
  const studentProfileRes = await fetch(`${BASE_URL}/profile`, { headers: studentHeaders });
  if (!studentProfileRes.ok) throw new Error(`Student profile failed: ${studentProfileRes.status}`);
  console.log("  ✓ Student profile & legal credentials page accessible (200 OK)");

  // Student checks notification feed
  const studentNotifRes = await fetch(`${BASE_URL}/api/notifications`, { headers: studentHeaders });
  if (!studentNotifRes.ok) throw new Error(`Notification feed failed: ${studentNotifRes.status}`);
  console.log("  ✓ Database-backed notifications API accessible (200 OK)");

  // 4. Admin Session Journey
  console.log("\n[STAGE 4] Simulating Admin Studio Journey...");
  const adminToken = await signToken({
    sub: "admin-journey-test-id",
    role: "ADMIN",
    fullName: "SikshaLive Admin",
    email: "admin@sikshalive.in",
  });

  const adminHeaders = { Cookie: `siksha_session=${adminToken}` };

  const adminOverviewRes = await fetch(`${BASE_URL}/admin`, { headers: adminHeaders });
  if (!adminOverviewRes.ok) throw new Error(`Admin overview failed: ${adminOverviewRes.status}`);
  console.log("  ✓ Admin Overview & KPIs accessible (200 OK)");

  const adminNewCourseRes = await fetch(`${BASE_URL}/admin/courses/new`, { headers: adminHeaders });
  if (!adminNewCourseRes.ok) throw new Error(`Admin new course wizard failed: ${adminNewCourseRes.status}`);
  console.log("  ✓ Course Creation Wizard accessible (200 OK)");

  const adminStudentsRes = await fetch(`${BASE_URL}/admin/students`, { headers: adminHeaders });
  if (!adminStudentsRes.ok) throw new Error(`Admin students ledger failed: ${adminStudentsRes.status}`);
  console.log("  ✓ Student Credential Ledger accessible (200 OK)");

  // 5. Logout Flow Verification
  console.log("\n[STAGE 5] Testing Dedicated Sign-Out Confirmation...");
  const logoutRes = await fetch(`${BASE_URL}/logout`);
  if (!logoutRes.ok) throw new Error(`Logout confirmation page failed: ${logoutRes.status}`);
  console.log("  ✓ Dedicated /logout confirmation page active (200 OK)");

  console.log("\n==================================================");
  console.log("   ALL JOURNEY & SECURITY AUDIT STAGES PASSED (100%)");
  console.log("==================================================\n");
}

runJourneyAudit().catch((err) => {
  console.error("Journey audit error:", err);
  process.exit(1);
});
