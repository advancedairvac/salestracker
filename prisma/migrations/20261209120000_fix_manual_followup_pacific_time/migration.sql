-- Older manual follow-ups stored 7:30 AM in the server timezone (UTC),
-- which made them arrive at the wrong Pacific local time.
-- Rebuild future pending manual due times as 7:30 AM America/Los_Angeles.
UPDATE "FollowUp"
SET "dueAt" = (
  (("dueAt"::date + TIME '07:30:00') AT TIME ZONE 'America/Los_Angeles')
  AT TIME ZONE 'UTC'
)
WHERE "status" = 'PENDING'::"FollowUpStatus"
  AND "scheduleType" = 'MANUAL'::"FollowUpScheduleType"
  AND "dueAt" IS NOT NULL
  AND "dueAt" >= (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
  AND "dueAt"::time = TIME '07:30:00';
