ALTER TABLE "Job"
ADD COLUMN "applicationMethod" TEXT NOT NULL DEFAULT 'WEBSITE';

UPDATE "Job"
SET "applicationMethod" = CASE
  WHEN "applicationUrl" <> '' THEN 'EXTERNAL'
  ELSE 'WEBSITE'
END;

ALTER TABLE "JobApplication"
ADD COLUMN "applicationReference" TEXT,
ADD COLUMN "submissionKey" TEXT,
ADD COLUMN "personalInformation" JSONB,
ADD COLUMN "educationDetails" JSONB,
ADD COLUMN "experienceDetails" JSONB,
ADD COLUMN "skillsDetails" JSONB,
ADD COLUMN "formVersion" TEXT;

ALTER TABLE "JobApplication"
ADD COLUMN "consentAccepted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "consentAt" TIMESTAMP(3);

UPDATE "JobApplication"
SET "applicationReference" = 'VRX-APP-OLD-' || upper(substr(md5("id"), 1, 12))
WHERE "applicationReference" IS NULL;

CREATE UNIQUE INDEX "JobApplication_applicationReference_key" ON "JobApplication"("applicationReference");
CREATE UNIQUE INDEX "JobApplication_submissionKey_key" ON "JobApplication"("submissionKey");
CREATE INDEX "JobApplication_source_submittedAt_idx" ON "JobApplication"("source", "submittedAt");

CREATE TABLE "JobApplicationDocument" (
  "id" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "contentType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "data" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "JobApplicationDocument_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "JobApplicationDocument_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "JobApplicationDocument_applicationId_createdAt_idx" ON "JobApplicationDocument"("applicationId", "createdAt");
