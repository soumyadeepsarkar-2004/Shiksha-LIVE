/**
 * @module tests/journey-audit.ts
 * @description Comprehensive automated simulation of Student and Admin journeys against live server.
 */
import fs from "fs";
import path from "path";
import prisma from "../src/lib/prisma";
import { signToken } from "../src/lib/auth";

if (!process.env.JWT_SECRET) {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*"?(.*?)"?\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    }
  }
}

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
  console.log("\n[STAGE 2] Testing Edge RBAC & Security Header Invariants...");
  
  // Security Headers verification
  const secHeaders = homeRes.headers;
  const xFrame = secHeaders.get("x-frame-options");
  const xContent = secHeaders.get("x-content-type-options");
  if (xFrame !== "DENY") {
    throw new Error(`Security Header Failure: X-Frame-Options expected DENY, got ${xFrame}`);
  }
  if (xContent !== "nosniff") {
    throw new Error(`Security Header Failure: X-Content-Type-Options expected nosniff, got ${xContent}`);
  }
  console.log("  ✓ HTTP Security Headers verified (X-Frame-Options: DENY, X-Content-Type-Options: nosniff)");

  const unauthAdminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  if (unauthAdminRes.status !== 307) {
    throw new Error(`Expected 307 redirect for unauthenticated /admin, got ${unauthAdminRes.status}`);
  }
  console.log("  ✓ Unauthenticated visitor to /admin correctly redirected (307)");

  // Edge API Guard: Unauthenticated call to /api/admin/stats must return 401
  const unauthApiAdminRes = await fetch(`${BASE_URL}/api/admin/stats`);
  if (unauthApiAdminRes.status !== 401) {
    throw new Error(`Expected 401 for unauthenticated /api/admin/stats, got ${unauthApiAdminRes.status}`);
  }
  console.log("  ✓ Edge API Guard: Unauthenticated access to /api/admin/* blocked (401 Unauthorized)");

  // 3. Student Session Journey
  console.log("\n[STAGE 3] Simulating Student Portal Journey...");
  const studentRecord = await prisma.user.findUnique({ where: { email: "student@sikshalive.in" } });
  const adminRecord = await prisma.user.findUnique({ where: { email: "admin@sikshalive.in" } });
  if (!studentRecord || !adminRecord) {
    throw new Error("Seeded accounts missing for journey test");
  }

  const studentToken = await signToken({
    sub: studentRecord.id,
    role: "STUDENT",
    fullName: studentRecord.fullName,
    email: studentRecord.email,
    tokenVersion: studentRecord.tokenVersion,
  });

  const studentHeaders = { Cookie: `siksha_session=${studentToken}` };

  // Unenrolled student must be blocked from workspace API (403 Forbidden)
  const unauthWorkspaceRes = await fetch(`${BASE_URL}/api/learn/nonexistent-course-id/workspace`, {
    headers: studentHeaders,
  });
  if (unauthWorkspaceRes.status !== 403) {
    throw new Error(`Expected 403 for unenrolled workspace access, got ${unauthWorkspaceRes.status}`);
  }
  console.log("  ✓ Workspace API strictly enforces course enrollment (403 Forbidden)");

  // Student attempts /admin (must be bounced to dashboard)
  const studentAdminRes = await fetch(`${BASE_URL}/admin`, {
    headers: studentHeaders,
    redirect: "manual",
  });
  if (studentAdminRes.status !== 307) {
    throw new Error(`Expected 307 redirect for student accessing /admin, got ${studentAdminRes.status}`);
  }
  console.log("  ✓ Student blocked from /admin and redirected to dashboard");

  // Student attempts to call /api/admin/* (must be blocked with 403 Forbidden)
  const studentApiAdminRes = await fetch(`${BASE_URL}/api/admin/stats`, {
    headers: studentHeaders,
  });
  if (studentApiAdminRes.status !== 403) {
    throw new Error(`Expected 403 for student accessing /api/admin/stats, got ${studentApiAdminRes.status}`);
  }
  console.log("  ✓ Edge API Guard: Student access to /api/admin/* blocked (403 Forbidden)");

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
    sub: adminRecord.id,
    role: "ADMIN",
    fullName: adminRecord.fullName,
    email: adminRecord.email,
    tokenVersion: adminRecord.tokenVersion,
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

  const presignRes = await fetch(`${BASE_URL}/api/admin/media/s3-presign`, {
    method: "POST",
    headers: { ...adminHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ fileName: "notes.pdf", contentType: "application/pdf", folder: "materials" }),
  });
  const presignJson = await presignRes.json();
  if (!presignRes.ok || !presignJson.success || !presignJson.data?.uploadUrl) {
    throw new Error(`Admin media presign failed: ${presignRes.status}`);
  }
  console.log(`  ✓ Media upload presign active (mode: ${presignJson.data.mode})`);

  const healthRes = await fetch(`${BASE_URL}/api/health`);
  const healthJson = await healthRes.json();
  if (!healthRes.ok || healthJson.status !== "healthy") {
    throw new Error(`Live health probe failed: ${healthRes.status}`);
  }
  console.log(`  ✓ Dynamic health check active (DB latency: ${healthJson.latencyMs}ms)`);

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
