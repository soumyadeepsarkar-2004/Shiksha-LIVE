-- AlterTable: Flexible Admin-controlled Video Watch-Time Eligibility Gate for Mark Complete / Mark as Read
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "minVideoWatchPct" INTEGER;
ALTER TABLE "LessonItem" ADD COLUMN IF NOT EXISTS "minVideoWatchPct" INTEGER;
ALTER TABLE "LessonProgress" ADD COLUMN IF NOT EXISTS "watchedPct" INTEGER NOT NULL DEFAULT 0;
