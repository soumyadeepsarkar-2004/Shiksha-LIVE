/**
 * Non-destructive production bootstrap: ensures Admin & Student accounts exist
 * on fresh PostgreSQL deployments without deleting any faculty-authored courses.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const dbUrl = process.env.DATABASE_URL || "";
if (!dbUrl.startsWith("postgres://") && !dbUrl.startsWith("postgresql://")) {
  console.log("[bootstrap-prod] Non-PostgreSQL DATABASE_URL detected; skipping cloud bootstrap.");
  process.exit(0);
}

const prisma = new PrismaClient();

async function main() {
  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@sikshalive.in" },
    select: { id: true },
  });

  if (!existingAdmin) {
    const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD || "admin123";
    if (!process.env.ADMIN_BOOTSTRAP_PASSWORD) {
      console.warn("[bootstrap-prod] Warning: ADMIN_BOOTSTRAP_PASSWORD not set; using default password.");
    }
    const adminHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: "admin@sikshalive.in",
        fullName: "SikshaLive Admin",
        passwordHash: adminHash,
        role: "ADMIN",
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
    console.log("[bootstrap-prod] Seeded admin@sikshalive.in");
  }

  const existingStudent = await prisma.user.findUnique({
    where: { email: "student@sikshalive.in" },
    select: { id: true },
  });

  if (!existingStudent) {
    const studentPassword = process.env.STUDENT_BOOTSTRAP_PASSWORD || "student123";
    const studentHash = await bcrypt.hash(studentPassword, 12);
    const student = await prisma.user.create({
      data: {
        email: "student@sikshalive.in",
        fullName: "Aarav Sharma",
        passwordHash: studentHash,
        role: "STUDENT",
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
    await prisma.notification.create({
      data: {
        userId: student.id,
        title: "Welcome to SikshaLive!",
        message: "Your learning workspace is active. Explore live masterclass schedules, Daily Practice Problems (DPP), and academic cohorts as they are published by faculty.",
        type: "system",
        linkUrl: "/dashboard",
      },
    });
    console.log("[bootstrap-prod] Seeded student@sikshalive.in");
  }
}

main()
  .catch((err) => {
    console.error("[bootstrap-prod] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
