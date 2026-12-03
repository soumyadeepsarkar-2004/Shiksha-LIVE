-- AlterTable: Track per-account onboarding completion cleanly across browsers/OAuth logins
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingSeenAt" TIMESTAMP(3);

-- CreateTable: Daily check-ins so Day 1 sign-in & visits count cleanly toward study streaks
CREATE TABLE IF NOT EXISTS "StudyCheckIn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'DASHBOARD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Verified live Teams classroom attendance log
CREATE TABLE IF NOT EXISTS "LiveAttendance" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "sessionTitle" TEXT NOT NULL,
    "sessionDate" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "StudyCheckIn_userId_dateKey_key" ON "StudyCheckIn"("userId", "dateKey");
CREATE INDEX IF NOT EXISTS "StudyCheckIn_userId_createdAt_idx" ON "StudyCheckIn"("userId", "createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "LiveAttendance_userId_courseId_sessionDate_key" ON "LiveAttendance"("userId", "courseId", "sessionDate");
CREATE INDEX IF NOT EXISTS "LiveAttendance_courseId_joinedAt_idx" ON "LiveAttendance"("courseId", "joinedAt");

-- AddForeignKey: StudyCheckIn -> User
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'StudyCheckIn_userId_fkey'
    ) THEN
        ALTER TABLE "StudyCheckIn"
        ADD CONSTRAINT "StudyCheckIn_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- AddForeignKey: LiveAttendance -> User & Course
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'LiveAttendance_userId_fkey'
    ) THEN
        ALTER TABLE "LiveAttendance"
        ADD CONSTRAINT "LiveAttendance_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'LiveAttendance_courseId_fkey'
    ) THEN
        ALTER TABLE "LiveAttendance"
        ADD CONSTRAINT "LiveAttendance_courseId_fkey"
        FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
