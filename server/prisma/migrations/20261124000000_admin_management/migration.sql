ALTER TABLE "Admin"
  ADD COLUMN "adminId" TEXT,
  ADD COLUMN "phone" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "roleTitle" TEXT NOT NULL DEFAULT 'Administrator',
  ADD COLUMN "accountRole" TEXT NOT NULL DEFAULT 'INVITED_ADMIN',
  ADD COLUMN "accountStatus" TEXT NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "invitationDate" TIMESTAMP(3),
  ADD COLUMN "lastLoginAt" TIMESTAMP(3);

UPDATE "Admin"
SET "adminId" = 'VRX-' || UPPER(REPLACE("id", '-', ''));

WITH first_admin AS (
  SELECT "id" FROM "Admin" ORDER BY "createdAt" ASC, "id" ASC LIMIT 1
)
UPDATE "Admin" SET "accountRole" = 'MAIN_ADMIN' WHERE "id" IN (SELECT "id" FROM first_admin);

ALTER TABLE "Admin" ALTER COLUMN "adminId" SET NOT NULL;
CREATE UNIQUE INDEX "Admin_adminId_key" ON "Admin"("adminId");

CREATE TABLE "AdminInvitation" (
  "id" TEXT NOT NULL,
  "adminId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "acceptedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminInvitation_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdminInvitation_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AdminInvitation_tokenHash_key" ON "AdminInvitation"("tokenHash");
CREATE INDEX "AdminInvitation_adminId_status_idx" ON "AdminInvitation"("adminId", "status");
CREATE INDEX "AdminInvitation_status_expiresAt_idx" ON "AdminInvitation"("status", "expiresAt");
