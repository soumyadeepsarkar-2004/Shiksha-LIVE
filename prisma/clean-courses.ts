import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🧹 Clearing all mock courses and associated test data...");

  await prisma.certificate.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.lessonProgress.deleteMany({});
  await prisma.lessonMaterial.deleteMany({});
  await prisma.lessonItem.deleteMany({});
  await prisma.module.deleteMany({});
  await prisma.teamsSchedule.deleteMany({});
  await prisma.enrollment.deleteMany({});
  await prisma.course.deleteMany({});

  console.log("✅ All mock courses, modules, lessons, and enrollments have been cleanly wiped.");
  console.log("✨ Platform is now a clean slate ready for Admin Studio course creation!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
