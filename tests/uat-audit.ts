/**
 * @module tests/uat-audit.ts
 * @description Comprehensive automated test runner for UAT-01 through UAT-05
 * auditing all architecture invariants and security specifications from the Blueprint.
 */
import prisma from "../src/lib/prisma";
import bcrypt from "bcryptjs";
import { signToken, verifyToken } from "../src/lib/auth";
import { toggleLessonComplete } from "../src/services/course.service";
import { startQuizAttempt, submitQuizAttempt } from "../src/services/quiz.service";
import { verifyCertificate } from "../src/services/certificate.service";

async function runAudit() {
  console.log("=================================================");
  console.log("   SIKSHALIVE END-TO-END BLUEPRINT & UAT AUDIT   ");
  console.log("=================================================");
  let passedCount = 0;
  let totalTests = 5;

  // UAT-01: Deterministic Seed & Database Integrity
  console.log("\n[TEST 1/5] UAT-01: Verifying Seed Data & Database Invariants...");
  const adminUser = await prisma.user.findUnique({ where: { email: "admin@sikshalive.in" } });
  const studentUser = await prisma.user.findUnique({ where: { email: "student@sikshalive.in" } });
  const courses = await prisma.course.findMany({
    include: {
      modules: { include: { lessons: true } },
      teamsSchedule: true,
      quiz: { include: { questions: true } },
    },
  });

  if (!adminUser || adminUser.role !== "ADMIN") {
    throw new Error("Admin user not found or role mismatch");
  }
  if (!studentUser || studentUser.role !== "STUDENT") {
    throw new Error("Student user not found or role mismatch");
  }
  if (courses.length < 2) {
    throw new Error(`Expected at least 2 courses, found ${courses.length}`);
  }
  const courseWithSchedule = courses.find((c) => c.teamsSchedule && c.teamsSchedule.isActive);
  if (!courseWithSchedule) {
    throw new Error("No active Microsoft Teams live schedule found");
  }
  console.log("  ✓ Admin & Student deterministic accounts exist");
  console.log(`  ✓ Found ${courses.length} courses with full syllabus, lessons, and live schedules`);
  passedCount++;

  // UAT-02: Authentication & Password Cryptography
  console.log("\n[TEST 2/5] UAT-02: Verifying Authentication & JWT Security...");
  const adminPwValid = await bcrypt.compare("admin123", adminUser.passwordHash);
  const studentPwValid = await bcrypt.compare("student123", studentUser.passwordHash);
  if (!adminPwValid || !studentPwValid) {
    throw new Error("Password hash verification failed");
  }
  const token = await signToken({
    sub: studentUser.id,
    role: studentUser.role,
    fullName: studentUser.fullName,
    email: studentUser.email,
  });
  const decoded = await verifyToken(token);
  if (!decoded || decoded.sub !== studentUser.id || decoded.role !== "STUDENT") {
    throw new Error("JWT generation or decoding mismatch");
  }
  console.log("  ✓ Bcrypt password hashing validated");
  console.log("  ✓ HS256 JWT cookie signing & verification operational");
  passedCount++;

  // UAT-03: Lesson Completion & Progress Engine
  console.log("\n[TEST 3/5] UAT-03: Verifying Progress Calculation & Milestone Gates...");
  const testCourse = courses[0];
  const firstLesson = testCourse.modules[0]?.lessons[0];
  if (!firstLesson) {
    throw new Error("No lessons in first course module");
  }
  const progressResult = await toggleLessonComplete(firstLesson.id, studentUser.id, true);
  if (typeof progressResult.progressPct !== "number") {
    throw new Error("Progress percentage calculation failed");
  }
  console.log(`  ✓ Student lesson completion toggled: ${progressResult.progressPct}% (${progressResult.completedCount}/${progressResult.totalCount} completed)`);
  passedCount++;

  // UAT-04: Anti-Cheat Final Assessment Engine
  console.log("\n[TEST 4/5] UAT-04: Verifying Anti-Cheat CBT Engine & Certificate Minting...");
  const courseWithQuiz = courses.find((c) => c.quiz && c.quiz.questions.length > 0);
  if (!courseWithQuiz || !courseWithQuiz.quiz) {
    throw new Error("No course with active quiz found");
  }
  const attemptPayload = await startQuizAttempt(courseWithQuiz.id, studentUser.id);
  // Verify correctIndex is NEVER leaked to client
  const leakedKey = attemptPayload.questions.some((q: any) => "correctIndex" in q);
  if (leakedKey) {
    throw new Error("SECURITY INVARIANT VIOLATION: correctIndex leaked in quiz start payload!");
  }
  console.log("  ✓ Security Check: correctIndex is strictly stripped from client quiz payloads");
  console.log(`  ✓ Quiz attempt initialized (Attempt ID: ${attemptPayload.attemptId})`);

  // Submit correct answers to test certificate generation
  const answerMap: Record<string, number> = {};
  for (const q of courseWithQuiz.quiz.questions) {
    answerMap[q.id] = q.correctIndex;
  }
  const submitResult = await submitQuizAttempt(
    courseWithQuiz.id,
    studentUser.id,
    attemptPayload.attemptId,
    answerMap
  );
  if (!submitResult.passed) {
    throw new Error(`Expected quiz to pass with 100%, got ${submitResult.scorePct}%`);
  }
  console.log(`  ✓ Exam passed with score ${submitResult.scorePct}%`);
  if (!submitResult.certificate) {
    throw new Error("Certificate was not minted upon passing exam");
  }
  console.log(`  ✓ Certificate minted: ${submitResult.certificate.certificateCode}`);
  passedCount++;

  // UAT-05: Public Certificate Verification Registry
  console.log("\n[TEST 5/5] UAT-05: Verifying Public Certificate Verification Service...");
  const verified = await verifyCertificate(submitResult.certificate.certificateCode);
  if (!verified || verified.recipientName !== studentUser.fullName) {
    throw new Error("Public certificate verification lookup failed");
  }
  console.log(`  ✓ Verified certificate ${verified.certificateCode} for recipient: ${verified.recipientName}`);
  console.log(`  ✓ Batch: ${verified.batchTag}, Final Score: ${verified.scorePct}%`);
  passedCount++;

  console.log("\n=================================================");
  console.log(`   ALL ${passedCount}/${totalTests} UAT AUDIT SUITES PASSED (100% GREEN)   `);
  console.log("=================================================\n");
}

runAudit()
  .catch((err) => {
    console.error("Audit failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
