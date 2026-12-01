/**
 * Automatically selects PostgreSQL (versioned migrations) or SQLite Prisma schema
 * based on DATABASE_URL, deploys versioned SQL migrations cleanly in cloud builds,
 * and generates Prisma Client.
 */
import { execSync } from "child_process";

const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (isPostgres && !process.env.DATABASE_URL_UNPOOLED && dbUrl) {
  process.env.DATABASE_URL_UNPOOLED = dbUrl;
}

const schemaPath = isPostgres
  ? "prisma/postgresql/schema.prisma"
  : "prisma/schema.prisma";

console.log(
  `[prisma-prepare] Generating Prisma Client for ${isPostgres ? "PostgreSQL" : "SQLite"} (${schemaPath})`
);
execSync(`npx prisma generate --schema=${schemaPath}`, { stdio: "inherit" });

if (isPostgres && process.env.VERCEL === "1") {
  console.log("[prisma-prepare] Running versioned PostgreSQL migrations (`prisma migrate deploy`)...");
  try {
    execSync(`npx prisma migrate deploy --schema=${schemaPath}`, {
      stdio: "pipe",
      encoding: "utf8",
    });
    console.log("[prisma-prepare] PostgreSQL migrations are up to date.");
  } catch (err) {
    const stderr = String(err?.stderr || err?.stdout || err?.message || "");
    if (stderr.includes("P3005")) {
      console.log(
        "[prisma-prepare] Existing live Postgres schema detected without _prisma_migrations; baselining 0001_init..."
      );
      execSync(
        `npx prisma migrate resolve --applied 0001_init --schema=${schemaPath}`,
        { stdio: "inherit" }
      );
      execSync(`npx prisma migrate deploy --schema=${schemaPath}`, {
        stdio: "inherit",
      });
    } else {
      console.error(stderr);
      throw err;
    }
  }
}
