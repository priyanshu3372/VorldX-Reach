CREATE TABLE "DemoOnboardingRequest" (
  "id" TEXT NOT NULL,
  "referenceNumber" TEXT NOT NULL,
  "submissionKey" TEXT NOT NULL,
  "requestType" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL DEFAULT '',
  "company" TEXT NOT NULL DEFAULT '',
  "responses" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "internalNotes" TEXT NOT NULL DEFAULT '',
  "assignedAdminId" TEXT,
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DemoOnboardingRequest_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DemoOnboardingRequest_assignedAdminId_fkey" FOREIGN KEY ("assignedAdminId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "DemoOnboardingStatusHistory" (
  "id" TEXT NOT NULL,
  "requestId" TEXT NOT NULL,
  "oldStatus" TEXT,
  "newStatus" TEXT NOT NULL,
  "changedBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DemoOnboardingStatusHistory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DemoOnboardingStatusHistory_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "DemoOnboardingRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "DemoOnboardingRequest_referenceNumber_key" ON "DemoOnboardingRequest"("referenceNumber");
CREATE UNIQUE INDEX "DemoOnboardingRequest_submissionKey_key" ON "DemoOnboardingRequest"("submissionKey");
CREATE INDEX "DemoOnboardingRequest_status_submittedAt_idx" ON "DemoOnboardingRequest"("status", "submittedAt");
CREATE INDEX "DemoOnboardingRequest_requestType_submittedAt_idx" ON "DemoOnboardingRequest"("requestType", "submittedAt");
CREATE INDEX "DemoOnboardingRequest_email_idx" ON "DemoOnboardingRequest"("email");
CREATE INDEX "DemoOnboardingStatusHistory_requestId_createdAt_idx" ON "DemoOnboardingStatusHistory"("requestId", "createdAt");
