-- AlterTable: Optional program/internship duration badge printed on course cards & certificates
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "durationLabel" TEXT;
