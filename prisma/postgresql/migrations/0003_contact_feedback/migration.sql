-- CreateTable
CREATE TABLE IF NOT EXISTS "ContactFeedback" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'feedback',
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContactFeedback_status_createdAt_idx" ON "ContactFeedback"("status", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContactFeedback_createdAt_idx" ON "ContactFeedback"("createdAt");
