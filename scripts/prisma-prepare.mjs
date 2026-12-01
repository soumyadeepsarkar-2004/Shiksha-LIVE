/**
 * Automatically selects PostgreSQL or SQLite Prisma schema based on DATABASE_URL,
 * pushes schema to PostgreSQL in cloud builds, and generates Prisma Client.
 */
import { execSync } from "child_process";

const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (isPostgres && !process.env.DATABASE_URL_UNPOOLED && dbUrl) {
  process.env.DATABASE_URL_UNPOOLED = dbUrl;
}

const schemaPath = isPostgres
  ? "prisma/schema.postgresql.prisma"
  : "prisma/schema.prisma";

console.log(`[prisma-prepare] Generating Prisma Client for ${isPostgres ? "PostgreSQL" : "SQLite"} (${schemaPath})`);
execSync(`npx prisma generate --schema=${schemaPath}`, { stdio: "inherit" });

if (isPostgres && process.env.VERCEL === "1") {
  console.log("[prisma-prepare] Pushing PostgreSQL schema in Vercel build...");
  execSync(`npx prisma db push --schema=${schemaPath} --skip-generate`, {
    stdio: "inherit",
  });
}
