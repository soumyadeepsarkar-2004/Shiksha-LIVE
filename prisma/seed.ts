/**
 * @module prisma/seed.ts
 * @description Deterministic dual-mode seed orchestrator.
 * Populates ready-to-test Admin, Student, TEAMS_ONLY course, RECORDED_AND_LIVE course,
 * and a verified completion certificate.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { teamsOnlyCourseData } from "./seed-data/teams-only-course";
import { hybridCourseData } from "./seed-data/hybrid-recorded-course";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting SikshaLive deterministic dual-mode seeding...");

  // 1. Seed Admin User
  const adminPasswordHash = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sikshalive.in" },
    update: {
      fullName: "SikshaLive Admin",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
    },
    create: {
      email: "admin@sikshalive.in",
      fullName: "SikshaLive Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin account seeded: ${admin.email} (password: admin123)`);

  // 2. Seed Student User
  const studentPasswordHash = await bcrypt.hash("student123", 12);
  const student = await prisma.user.upsert({
    where: { email: "student@sikshalive.in" },
    update: {
      fullName: "Aarav Sharma",
      role: "STUDENT",
      passwordHash: studentPasswordHash,
    },
    create: {
      email: "student@sikshalive.in",
      fullName: "Aarav Sharma",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });
  console.log(`✅ Student account seeded: ${student.email} (password: student123)`);

  // 3. Seed Course 1: TEAMS_ONLY Batch Course
  const course1 = await prisma.course.upsert({
    where: { slug: teamsOnlyCourseData.slug },
    update: {
      title: teamsOnlyCourseData.title,
      batchTag: teamsOnlyCourseData.batchTag,
      deliveryMode: teamsOnlyCourseData.deliveryMode,
      description: teamsOnlyCourseData.description,
      thumbnailUrl: teamsOnlyCourseData.thumbnailUrl,
      passingScorePct: teamsOnlyCourseData.passingScorePct,
      requiredCompletionPct: teamsOnlyCourseData.requiredCompletionPct,
      isPublished: true,
    },
    create: {
      title: teamsOnlyCourseData.title,
      slug: teamsOnlyCourseData.slug,
      batchTag: teamsOnlyCourseData.batchTag,
      deliveryMode: teamsOnlyCourseData.deliveryMode,
      description: teamsOnlyCourseData.description,
      thumbnailUrl: teamsOnlyCourseData.thumbnailUrl,
      passingScorePct: teamsOnlyCourseData.passingScorePct,
      requiredCompletionPct: teamsOnlyCourseData.requiredCompletionPct,
      isPublished: true,
    },
  });

  // Teams schedule for Course 1
  await prisma.teamsSchedule.upsert({
    where: { courseId: course1.id },
    update: {
      sessionTitle: teamsOnlyCourseData.teamsSchedule.sessionTitle,
      teamsMeetingUrl: teamsOnlyCourseData.teamsSchedule.teamsMeetingUrl,
      scheduledAt: teamsOnlyCourseData.teamsSchedule.scheduledAt,
      isActive: teamsOnlyCourseData.teamsSchedule.isActive,
      notes: teamsOnlyCourseData.teamsSchedule.notes,
    },
    create: {
      courseId: course1.id,
      sessionTitle: teamsOnlyCourseData.teamsSchedule.sessionTitle,
      teamsMeetingUrl: teamsOnlyCourseData.teamsSchedule.teamsMeetingUrl,
      scheduledAt: teamsOnlyCourseData.teamsSchedule.scheduledAt,
      isActive: teamsOnlyCourseData.teamsSchedule.isActive,
      notes: teamsOnlyCourseData.teamsSchedule.notes,
    },
  });

  // Modules & Lessons for Course 1
  for (const modData of teamsOnlyCourseData.modules) {
    let mod = await prisma.module.findFirst({
      where: { courseId: course1.id, orderIndex: modData.orderIndex },
    });
    if (!mod) {
      mod = await prisma.module.create({
        data: {
          courseId: course1.id,
          title: modData.title,
          description: modData.description,
          orderIndex: modData.orderIndex,
        },
      });
    }

    for (const lData of modData.lessons) {
      let lesson = await prisma.lessonItem.findFirst({
        where: { moduleId: mod.id, orderIndex: lData.orderIndex },
      });
      if (!lesson) {
        lesson = await prisma.lessonItem.create({
          data: {
            moduleId: mod.id,
            title: lData.title,
            type: lData.type,
            orderIndex: lData.orderIndex,
            contentMarkdown: lData.contentMarkdown,
            teamsJoinUrl: lData.teamsJoinUrl,
          },
        });

        if (lData.materials) {
          for (const mat of lData.materials) {
            await prisma.lessonMaterial.create({
              data: {
                lessonItemId: lesson.id,
                fileName: mat.fileName,
                fileUrl: mat.fileUrl,
                fileSizeBytes: mat.fileSizeBytes,
                mimeType: mat.mimeType,
              },
            });
          }
        }
      }
    }
  }

  // Quiz for Course 1
  const quiz1 = await prisma.quiz.upsert({
    where: { courseId: course1.id },
    update: {
      title: teamsOnlyCourseData.quiz.title,
      timeLimitMinutes: teamsOnlyCourseData.quiz.timeLimitMinutes,
      isEnabled: true,
    },
    create: {
      courseId: course1.id,
      title: teamsOnlyCourseData.quiz.title,
      timeLimitMinutes: teamsOnlyCourseData.quiz.timeLimitMinutes,
      isEnabled: true,
    },
  });

  // Quiz Questions for Course 1
  const existingQ1 = await prisma.question.count({ where: { quizId: quiz1.id } });
  if (existingQ1 === 0) {
    for (let i = 0; i < teamsOnlyCourseData.quiz.questions.length; i++) {
      const q = teamsOnlyCourseData.quiz.questions[i];
      await prisma.question.create({
        data: {
          quizId: quiz1.id,
          prompt: q.prompt,
          options: JSON.stringify(q.options),
          correctIndex: q.correctIndex,
          points: q.points,
          orderIndex: i,
        },
      });
    }
  }
  console.log(`✅ Seed Course 1 (TEAMS_ONLY) seeded: ${course1.title}`);

  // 4. Seed Course 2: RECORDED_AND_LIVE Hybrid Course
  const course2 = await prisma.course.upsert({
    where: { slug: hybridCourseData.slug },
    update: {
      title: hybridCourseData.title,
      batchTag: hybridCourseData.batchTag,
      deliveryMode: hybridCourseData.deliveryMode,
      description: hybridCourseData.description,
      thumbnailUrl: hybridCourseData.thumbnailUrl,
      passingScorePct: hybridCourseData.passingScorePct,
      requiredCompletionPct: hybridCourseData.requiredCompletionPct,
      isPublished: true,
    },
    create: {
      title: hybridCourseData.title,
      slug: hybridCourseData.slug,
      batchTag: hybridCourseData.batchTag,
      deliveryMode: hybridCourseData.deliveryMode,
      description: hybridCourseData.description,
      thumbnailUrl: hybridCourseData.thumbnailUrl,
      passingScorePct: hybridCourseData.passingScorePct,
      requiredCompletionPct: hybridCourseData.requiredCompletionPct,
      isPublished: true,
    },
  });

  // Teams schedule for Course 2
  await prisma.teamsSchedule.upsert({
    where: { courseId: course2.id },
    update: {
      sessionTitle: hybridCourseData.teamsSchedule.sessionTitle,
      teamsMeetingUrl: hybridCourseData.teamsSchedule.teamsMeetingUrl,
      scheduledAt: hybridCourseData.teamsSchedule.scheduledAt,
      isActive: hybridCourseData.teamsSchedule.isActive,
      notes: hybridCourseData.teamsSchedule.notes,
    },
    create: {
      courseId: course2.id,
      sessionTitle: hybridCourseData.teamsSchedule.sessionTitle,
      teamsMeetingUrl: hybridCourseData.teamsSchedule.teamsMeetingUrl,
      scheduledAt: hybridCourseData.teamsSchedule.scheduledAt,
      isActive: hybridCourseData.teamsSchedule.isActive,
      notes: hybridCourseData.teamsSchedule.notes,
    },
  });

  // Modules & Lessons for Course 2
  for (const modData of hybridCourseData.modules) {
    let mod = await prisma.module.findFirst({
      where: { courseId: course2.id, orderIndex: modData.orderIndex },
    });
    if (!mod) {
      mod = await prisma.module.create({
        data: {
          courseId: course2.id,
          title: modData.title,
          description: modData.description,
          orderIndex: modData.orderIndex,
        },
      });
    }

    for (const lData of modData.lessons) {
      let lesson = await prisma.lessonItem.findFirst({
        where: { moduleId: mod.id, orderIndex: lData.orderIndex },
      });
      if (!lesson) {
        lesson = await prisma.lessonItem.create({
          data: {
            moduleId: mod.id,
            title: lData.title,
            type: lData.type,
            orderIndex: lData.orderIndex,
            contentMarkdown: lData.contentMarkdown,
            streamVideoUid: (lData as any).streamVideoUid,
            videoDurationSec: (lData as any).videoDurationSec,
            teamsJoinUrl: (lData as any).teamsJoinUrl,
          },
        });

        if ((lData as any).materials) {
          for (const mat of (lData as any).materials) {
            await prisma.lessonMaterial.create({
              data: {
                lessonItemId: lesson.id,
                fileName: mat.fileName,
                fileUrl: mat.fileUrl,
                fileSizeBytes: mat.fileSizeBytes,
                mimeType: mat.mimeType,
              },
            });
          }
        }
      }
    }
  }

  // Quiz for Course 2
  const quiz2 = await prisma.quiz.upsert({
    where: { courseId: course2.id },
    update: {
      title: hybridCourseData.quiz.title,
      timeLimitMinutes: hybridCourseData.quiz.timeLimitMinutes,
      isEnabled: true,
    },
    create: {
      courseId: course2.id,
      title: hybridCourseData.quiz.title,
      timeLimitMinutes: hybridCourseData.quiz.timeLimitMinutes,
      isEnabled: true,
    },
  });

  const existingQ2 = await prisma.question.count({ where: { quizId: quiz2.id } });
  if (existingQ2 === 0) {
    for (let i = 0; i < hybridCourseData.quiz.questions.length; i++) {
      const q = hybridCourseData.quiz.questions[i];
      await prisma.question.create({
        data: {
          quizId: quiz2.id,
          prompt: q.prompt,
          options: JSON.stringify(q.options),
          correctIndex: q.correctIndex,
          points: q.points,
          orderIndex: i,
        },
      });
    }
  }
  console.log(`✅ Seed Course 2 (RECORDED_AND_LIVE) seeded: ${course2.title}`);

  // 5. Seed Student Enrollment & Certificate in Course 1
  const allCourse1Lessons = await prisma.lessonItem.findMany({
    where: { module: { courseId: course1.id } },
  });

  // Mark all lessons completed for student in Course 1
  for (const l of allCourse1Lessons) {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonItemId: { userId: student.id, lessonItemId: l.id } },
      update: { isCompleted: true, completedAt: new Date() },
      create: {
        userId: student.id,
        lessonItemId: l.id,
        isCompleted: true,
        completedAt: new Date(),
      },
    });
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: student.id, courseId: course1.id } },
    update: { progressPct: 100, lastLessonId: allCourse1Lessons[0]?.id },
    create: {
      userId: student.id,
      courseId: course1.id,
      progressPct: 100,
      lastLessonId: allCourse1Lessons[0]?.id,
    },
  });

  // Seed sample verified certificate for student
  const sampleCertificateCode = "SL-2026-8F4A-91C2";
  const cert = await prisma.certificate.upsert({
    where: { certificateCode: sampleCertificateCode },
    update: {
      scorePct: 100,
      userId: student.id,
      courseId: course1.id,
    },
    create: {
      certificateCode: sampleCertificateCode,
      userId: student.id,
      courseId: course1.id,
      scorePct: 100,
      issuedAt: new Date(),
    },
  });
  console.log(`✅ Sample Verified Certificate seeded: ${cert.certificateCode}`);

  console.log("🚀 All seed data populated successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
