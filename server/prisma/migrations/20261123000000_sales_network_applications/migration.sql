CREATE TABLE "SalesNetworkApplication" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "currentOccupation" TEXT NOT NULL,
    "experienceType" TEXT NOT NULL,
    "totalSalesExperience" TEXT NOT NULL,
    "currentCompany" TEXT,
    "highestEducation" TEXT NOT NULL,
    "previousExperience" TEXT,
    "preferredWorkType" TEXT NOT NULL,
    "productCategories" JSONB NOT NULL,
    "salesSkills" TEXT NOT NULL,
    "communicationSkills" TEXT NOT NULL,
    "linkedinUrl" TEXT,
    "portfolioUrl" TEXT,
    "additionalInformation" TEXT,
    "termsAccepted" BOOLEAN NOT NULL DEFAULT false,
    "privacyConsent" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "internalNotes" TEXT NOT NULL DEFAULT '',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SalesNetworkApplication_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SalesNetworkApplication_status_check" CHECK ("status" IN ('NEW', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'))
);

CREATE TABLE "SalesNetworkApplicationHistory" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "previousStatus" TEXT,
    "newStatus" TEXT NOT NULL,
    "changedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SalesNetworkApplicationHistory_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SalesNetworkApplicationHistory_newStatus_check" CHECK ("newStatus" IN ('NEW', 'UNDER_REVIEW', 'APPROVED', 'REJECTED')),
    CONSTRAINT "SalesNetworkApplicationHistory_previousStatus_check" CHECK ("previousStatus" IS NULL OR "previousStatus" IN ('NEW', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'))
);

CREATE UNIQUE INDEX "SalesNetworkApplication_reference_key" ON "SalesNetworkApplication"("reference");
CREATE UNIQUE INDEX "SalesNetworkApplication_dedupeKey_key" ON "SalesNetworkApplication"("dedupeKey");
CREATE INDEX "SalesNetworkApplication_status_submittedAt_idx" ON "SalesNetworkApplication"("status", "submittedAt");
CREATE INDEX "SalesNetworkApplication_city_state_idx" ON "SalesNetworkApplication"("city", "state");
CREATE INDEX "SalesNetworkApplication_experienceType_preferredWorkType_idx" ON "SalesNetworkApplication"("experienceType", "preferredWorkType");
CREATE INDEX "SalesNetworkApplication_email_idx" ON "SalesNetworkApplication"("email");
CREATE INDEX "SalesNetworkApplication_phone_idx" ON "SalesNetworkApplication"("phone");
CREATE INDEX "SalesNetworkApplicationHistory_applicationId_createdAt_idx" ON "SalesNetworkApplicationHistory"("applicationId", "createdAt");

ALTER TABLE "SalesNetworkApplicationHistory"
ADD CONSTRAINT "SalesNetworkApplicationHistory_applicationId_fkey"
FOREIGN KEY ("applicationId") REFERENCES "SalesNetworkApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;
