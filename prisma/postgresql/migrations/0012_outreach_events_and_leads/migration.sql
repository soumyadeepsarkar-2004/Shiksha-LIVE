-- Migration: LiveEvent & OutreachLead tables for Sunday Masterclasses, Exam Survival Marathons, and 1st-Year Campus Ambassadors

CREATE TABLE IF NOT EXISTS "LiveEvent" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "eventType" TEXT NOT NULL DEFAULT 'SUNDAY_MASTERCLASS',
    "speakerName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "durationMin" INTEGER NOT NULL DEFAULT 60,
    "meetingUrl" TEXT,
    "promoCouponCode" TEXT,
    "targetCourseId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "OutreachLead" (
    "id" TEXT NOT NULL,
    "leadType" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneWhatsapp" TEXT,
    "collegeName" TEXT,
    "semesterBranch" TEXT,
    "eventId" TEXT,
    "optInEmails" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutreachLead_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "LiveEvent_slug_key" ON "LiveEvent"("slug");
CREATE INDEX IF NOT EXISTS "LiveEvent_isPublished_scheduledAt_idx" ON "LiveEvent"("isPublished", "scheduledAt");
CREATE INDEX IF NOT EXISTS "OutreachLead_leadType_createdAt_idx" ON "OutreachLead"("leadType", "createdAt");
CREATE INDEX IF NOT EXISTS "OutreachLead_eventId_idx" ON "OutreachLead"("eventId");
CREATE INDEX IF NOT EXISTS "OutreachLead_email_idx" ON "OutreachLead"("email");

DO $$ BEGIN
    ALTER TABLE "LiveEvent" ADD CONSTRAINT "LiveEvent_targetCourseId_fkey" FOREIGN KEY ("targetCourseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE "OutreachLead" ADD CONSTRAINT "OutreachLead_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "LiveEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
