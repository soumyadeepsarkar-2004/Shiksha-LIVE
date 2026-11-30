/**
 * @module prisma/seed.ts
 * @description Production seed orchestrator for SikshaLive.
 * Enforces a strict clean slate: 0 mock/pre-populated courses.
 * All courses are fully authored, published, and controlled by Admins and Teachers
 * through the Admin Studio.
 * Initializes deterministic secure Admin and Student accounts for instant access.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Initializing SikshaLive clean-slate production database...");

  // 1. Wipe all existing courses and course-dependent records
  await prisma.certificate.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.lessonMaterial.deleteMany();
  await prisma.lessonItem.deleteMany();
  await prisma.module.deleteMany();
  await prisma.teamsSchedule.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  console.log("🧹 Clean Slate Enforced: All courses, modules, lessons, and quizzes purged.");

  // 2. Seed Deterministic Admin Account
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
  console.log(`✅ Admin account ready: ${admin.email} (password: admin123)`);

  // 3. Seed Deterministic Student Account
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
  console.log(`✅ Student account ready: ${student.email} (password: student123)`);

  // 4. Welcome Notification for Student
  await prisma.notification.deleteMany({ where: { userId: student.id } });
  await prisma.notification.create({
    data: {
      userId: student.id,
      title: "Welcome to SikshaLive!",
      message: "Your learning workspace is active. Explore live masterclass schedules, Daily Practice Problems (DPP), and academic cohorts as they are published by faculty.",
      type: "system",
      linkUrl: "/dashboard",
    },
  });

  const courseCount = await prisma.course.count();
  console.log(`🚀 Database status: Exactly ${courseCount} courses present. Ready for Admin authoring.`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
