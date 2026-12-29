ALTER TABLE "User" ADD COLUMN "followUpNotificationTime" TEXT NOT NULL DEFAULT '07:30';
ALTER TABLE "FollowUpSchedule" ADD COLUMN "notificationTime" TEXT NOT NULL DEFAULT '07:30';

-- Existing standard reminders used date-only offsets. Move pending reminders
-- to the default Pacific notification time on their original calendar date.
UPDATE "FollowUp" AS f
SET "dueAt" = (((f."dueAt"::date + TIME '07:30') AT TIME ZONE 'America/Los_Angeles') AT TIME ZONE 'UTC')
WHERE f."scheduleType" = 'STANDARD' AND f."status" = 'PENDING'
  AND f."dueAt" IS NOT NULL AND f."notificationSentAt" IS NULL
  AND NOT EXISTS (SELECT 1 FROM "NotificationLog" n WHERE n."followUpId" = f.id AND n.status = 'PROCESSING');
