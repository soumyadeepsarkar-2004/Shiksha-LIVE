/**
 * @module prisma/seed.ts
 * @description Production seed orchestrator.
 * Initializes secure Admin and Student user accounts with zero mock courses.
 * The platform starts as a pristine infrastructure where courses are created dynamically in Admin Studio.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Initializing SikshaLive clean-slate accounts...");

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
  console.log(`✅ Admin account ready: ${admin.email} (password: admin123)`);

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
  console.log(`✅ Student account ready: ${student.email} (password: student123)`);

  console.log("🚀 Platform initialized with clean slate: 0 mock courses, pristine catalog ready for authoring.");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
