/**
 * Automatically selects PostgreSQL or SQLite Prisma schema based on DATABASE_URL
 * so Vercel/serverless PostgreSQL builds and local SQLite builds stay aligned.
 */
import { execSync } from "child_process";

const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

const schemaPath = isPostgres
  ? "prisma/schema.postgresql.prisma"
  : "prisma/schema.prisma";

console.log(`[prisma-prepare] Generating Prisma Client for ${isPostgres ? "PostgreSQL" : "SQLite"} (${schemaPath})`);
execSync(`npx prisma generate --schema=${schemaPath}`, { stdio: "inherit" });
