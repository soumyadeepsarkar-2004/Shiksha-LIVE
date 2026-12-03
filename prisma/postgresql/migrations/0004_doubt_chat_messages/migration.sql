-- CreateTable
CREATE TABLE IF NOT EXISTS "CourseDoubtMessage" (
    "id" TEXT NOT NULL,
    "doubtId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "senderRole" TEXT NOT NULL DEFAULT 'STUDENT',
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourseDoubtMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CourseDoubtMessage_doubtId_createdAt_idx" ON "CourseDoubtMessage"("doubtId", "createdAt");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'CourseDoubtMessage_doubtId_fkey'
    ) THEN
        ALTER TABLE "CourseDoubtMessage"
        ADD CONSTRAINT "CourseDoubtMessage_doubtId_fkey"
        FOREIGN KEY ("doubtId") REFERENCES "CourseDoubt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
