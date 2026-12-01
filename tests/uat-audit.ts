/**
 * @module tests/uat-audit.ts
 * @description Comprehensive automated test runner for UAT-01 through UAT-05
 * auditing all architecture invariants, security specifications, and dynamic course lifecycles.
 */
import prisma from "../src/lib/prisma";
import bcrypt from "bcryptjs";
import { signToken, verifyToken } from "../src/lib/auth";
import { toggleLessonComplete } from "../src/services/course.service";
import { startQuizAttempt, submitQuizAttempt } from "../src/services/quiz.service";
import { verifyCertificate, getCertificate } from "../src/services/certificate.service";

async function runAudit() {
  console.log("=================================================");
  console.log("   SIKSHALIVE END-TO-END BLUEPRINT & UAT AUDIT   ");
  console.log("=================================================");
  let passedCount = 0;
  let totalTests = 5;

  // UAT-01: Deterministic Seed & Database Integrity
  console.log("\n[TEST 1/5] UAT-01: Verifying Seed Data & RBAC Invariants...");
  const adminUser = await prisma.user.findUnique({ where: { email: "admin@sikshalive.in" } });
  const studentUser = await prisma.user.findUnique({ where: { email: "student@sikshalive.in" } });

  if (!adminUser || adminUser.role !== "ADMIN") {
    throw new Error("Admin user not found or role mismatch");
  }
  if (!studentUser || studentUser.role !== "STUDENT") {
    throw new Error("Student user not found or role mismatch");
  }
  console.log("  ✓ Admin & Student deterministic accounts exist with strict roles (ADMIN, STUDENT)");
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
    role: studentUser.role as any,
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

  // Setup temporary test course for dynamic engine testing
  console.log("\n[TEST SETUP] Creating dynamic course sandbox for lifecycle verification...");
  const testCourse = await prisma.course.create({
    data: {
      title: "UAT Dynamic Architecture Test Course",
      slug: `uat-test-${Date.now()}`,
      batchTag: "TEST-COHORT-2026",
      description: "Automated test harness course verifying modular syllabus and CBT.",
      deliveryMode: "TEAMS_ONLY",
      isPublished: true,
      passingScorePct: 70,
      requiredCompletionPct: 100,
      teamsSchedule: {
        create: {
          sessionTitle: "UAT Live Lecture",
          teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/test",
          isActive: true,
        },
      },
      modules: {
        create: [
          {
            title: "Module 1: Dynamic Scaffolding",
            orderIndex: 0,
            lessons: {
              create: [
                {
                  title: "Lesson 1.1: Platform Verification",
                  type: "VIDEO",
                  orderIndex: 0,
                  contentMarkdown: "Verification lecture markdown.",
                },
              ],
            },
          },
        ],
      },
      quiz: {
        create: {
          title: "UAT End-to-End Quiz",
          timeLimitMinutes: 15,
          isEnabled: true,
          questions: {
            create: [
              {
                prompt: "Which protocol secures JWT sessions?",
                options: JSON.stringify(["HS256", "None", "MD5", "Plaintext"]),
                correctIndex: 0,
                points: 1,
                orderIndex: 0,
              },
            ],
          },
        },
      },
    },
    include: {
      modules: { include: { lessons: true } },
      quiz: { include: { questions: true } },
    },
  });

  // Enroll student into test course
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: studentUser.id, courseId: testCourse.id } },
    update: { progressPct: 0 },
    create: { userId: studentUser.id, courseId: testCourse.id, progressPct: 0 },
  });

  try {
    // UAT-03: Lesson Completion & Progress Engine
    console.log("\n[TEST 3/5] UAT-03: Verifying Progress Calculation & Milestone Gates...");
    const firstLesson = testCourse.modules[0].lessons[0];
    const progressResult = await toggleLessonComplete(firstLesson.id, studentUser.id, true);
    if (typeof progressResult.progressPct !== "number") {
      throw new Error("Progress percentage calculation failed");
    }
    console.log(
      `  ✓ Student lesson completion toggled: ${progressResult.progressPct}% complete (isCompleted: ${progressResult.isCompleted})`
    );
    // Verify unenrolled user cannot toggle completion
    let blockedUnenrolled = false;
    try {
      await toggleLessonComplete(firstLesson.id, adminUser.id, true);
    } catch (err: any) {
      if (err.message === "NOT_ENROLLED") blockedUnenrolled = true;
    }
    if (!blockedUnenrolled) {
      throw new Error("SECURITY INVARIANT VIOLATION: Unenrolled user toggled lesson completion!");
    }
    console.log("  ✓ Security Check: toggleLessonComplete rejects unenrolled accounts (NOT_ENROLLED)");
    passedCount++;

    // UAT-04: Anti-Cheat Final Assessment Engine
    console.log("\n[TEST 4/5] UAT-04: Verifying Anti-Cheat CBT Engine & Certificate Minting...");
    const attemptPayload = await startQuizAttempt(testCourse.id, studentUser.id);
    const leakedKey = attemptPayload.questions.some((q: any) => "correctIndex" in q);
    if (leakedKey) {
      throw new Error("SECURITY INVARIANT VIOLATION: correctIndex leaked in quiz start payload!");
    }
    console.log("  ✓ Security Check: correctIndex is strictly stripped from client quiz payloads");
    console.log(`  ✓ Quiz attempt initialized (Attempt ID: ${attemptPayload.attemptId})`);

    // Submit correct answers
    const answerMap: Record<string, number> = {};
    for (const q of testCourse.quiz!.questions) {
      answerMap[q.id] = q.correctIndex;
    }
    const submitResult = await submitQuizAttempt(
      testCourse.id,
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

    // Verify duplicate/race submission is atomically blocked
    let blockedDuplicate = false;
    try {
      await submitQuizAttempt(testCourse.id, studentUser.id, attemptPayload.attemptId, answerMap);
    } catch (err: any) {
      if (err.message === "ATTEMPT_ALREADY_SUBMITTED") blockedDuplicate = true;
    }
    if (!blockedDuplicate) {
      throw new Error("CONCURRENCY VIOLATION: Duplicate quiz submission succeeded!");
    }
    console.log("  ✓ Concurrency Check: Duplicate/race quiz submission atomically blocked");
    passedCount++;

    // UAT-05: Public Certificate Verification Registry
    console.log("\n[TEST 5/5] UAT-05: Verifying Public Certificate Verification Service...");
    const verified = await verifyCertificate(submitResult.certificate.certificateCode);
    if (!verified || verified.recipientName !== studentUser.fullName) {
      throw new Error("Public certificate verification lookup failed");
    }
    const certObj = await getCertificate(submitResult.certificate.id);
    if (!certObj || "email" in certObj.user) {
      throw new Error("SECURITY INVARIANT VIOLATION: getCertificate exposed user email PII!");
    }
    console.log("  ✓ Privacy Check: getCertificate strictly omits user email PII");
    console.log(`  ✓ Verified certificate ${verified.certificateCode} for recipient: ${verified.recipientName}`);
    console.log(`  ✓ Batch: ${verified.batchTag}, Final Score: ${verified.scorePct}%`);
    passedCount++;

  } finally {
    // Teardown: Clean up test course to leave database completely clean
    console.log("\n[TEST TEARDOWN] Cleaning up test course to ensure clean slate...");
    await prisma.certificate.deleteMany({ where: { courseId: testCourse.id } });
    await prisma.quizAttempt.deleteMany({ where: { quiz: { courseId: testCourse.id } } });
    await prisma.question.deleteMany({ where: { quiz: { courseId: testCourse.id } } });
    await prisma.quiz.deleteMany({ where: { courseId: testCourse.id } });
    await prisma.lessonProgress.deleteMany({ where: { lessonItem: { module: { courseId: testCourse.id } } } });
    await prisma.lessonMaterial.deleteMany({ where: { lessonItem: { module: { courseId: testCourse.id } } } });
    await prisma.lessonItem.deleteMany({ where: { module: { courseId: testCourse.id } } });
    await prisma.module.deleteMany({ where: { courseId: testCourse.id } });
    await prisma.teamsSchedule.deleteMany({ where: { courseId: testCourse.id } });
    await prisma.enrollment.deleteMany({ where: { courseId: testCourse.id } });
    await prisma.course.deleteMany({ where: { id: testCourse.id } });
    console.log("  ✓ Database restored to pristine clean state.");
  }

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
