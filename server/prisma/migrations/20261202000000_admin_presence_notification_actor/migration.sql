ALTER TABLE "AdminSession" ADD COLUMN "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Admin" ADD COLUMN "lastActiveAt" TIMESTAMP(3);

ALTER TABLE "Notification" ADD COLUMN "actorAdminId" TEXT;
ALTER TABLE "Notification" ADD COLUMN "actorName" TEXT;
ALTER TABLE "Notification" ADD COLUMN "actorRole" TEXT;

CREATE INDEX "AdminSession_adminId_lastActiveAt_idx" ON "AdminSession"("adminId", "lastActiveAt");
CREATE INDEX "Notification_actorAdminId_createdAt_idx" ON "Notification"("actorAdminId", "createdAt");
