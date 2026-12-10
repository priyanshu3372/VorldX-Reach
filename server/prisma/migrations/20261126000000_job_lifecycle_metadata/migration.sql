ALTER TABLE "Job"
ADD COLUMN "deletedBy" TEXT,
ADD COLUMN "closedAt" TIMESTAMP(3),
ADD COLUMN "statusBeforeClose" TEXT;

UPDATE "Job"
SET "closedAt" = "updatedAt"
WHERE "status" = 'Closed' AND "closedAt" IS NULL;
