import { randomUUID } from "node:crypto";
import { PrismaClient } from "../generated/prisma-admin-presence/index.js";

const TARGET_EMAIL = "vorldxreach@gmail.com";
const CURRENT_EMAIL = "codewithravindra8201@gmail.com";
const TRANSFER_EVENT = "admin.super_admin.transferred";
const APPLY = process.argv.includes("--apply");
const CONFIRM_TRANSFER = process.argv.includes("--confirm-transfer");
const CONFIRM_PRODUCTION = process.argv.includes("--confirm-production");
const prisma = new PrismaClient();

async function inspect(client) {
  const [target, current, activeMainAdminCount] = await Promise.all([
    client.admin.findUnique({
      where: { email: TARGET_EMAIL },
      include: { invitations: { orderBy: { createdAt: "desc" }, take: 1 }, _count: { select: { sessions: true } } },
    }),
    client.admin.findUnique({
      where: { email: CURRENT_EMAIL },
      include: { _count: { select: { sessions: true } } },
    }),
    client.admin.count({ where: { accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE" } }),
  ]);

  if (!target || !current) throw new Error("Both existing Admin accounts must be present.");
  if (target.id === current.id) throw new Error("The target and current Main Admin must be different accounts.");
  if (target.accountRole !== "INVITED_ADMIN" || target.accountStatus !== "ACTIVE") throw new Error("Target must still be an ACTIVE INVITED_ADMIN.");
  if (current.accountRole !== "MAIN_ADMIN" || current.accountStatus !== "ACTIVE") throw new Error("Current account must still be the ACTIVE MAIN_ADMIN.");
  if (activeMainAdminCount !== 1) throw new Error(`Expected exactly one active MAIN_ADMIN before transfer; found ${activeMainAdminCount}.`);

  const previousTransfer = await client.auditLog.findFirst({
    where: {
      type: TRANSFER_EVENT,
      actor: target.adminId,
      details: { contains: `from ${target.adminId} to ${current.adminId}` },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, createdAt: true, details: true },
  });
  if (!previousTransfer) throw new Error("No prior audited transfer from the target to the current Main Admin was found; refusing to transfer.");

  return { target, current, activeMainAdminCount, previousTransfer };
}

function publicSummary({ target, current, activeMainAdminCount, previousTransfer }) {
  return {
    target: { email: target.email, accountRole: target.accountRole, accountStatus: target.accountStatus, createdAt: target.createdAt, latestInvitation: target.invitations[0] ? { status: target.invitations[0].status, acceptedAt: target.invitations[0].acceptedAt } : null, sessions: target._count.sessions },
    currentMainAdmin: { email: current.email, accountRole: current.accountRole, accountStatus: current.accountStatus, sessions: current._count.sessions },
    activeMainAdminCount,
    priorTransferEvidence: { createdAt: previousTransfer.createdAt, details: previousTransfer.details },
    planned: [
      `Set ${TARGET_EMAIL} to ACTIVE MAIN_ADMIN.`,
      `Set ${CURRENT_EMAIL} to ACTIVE INVITED_ADMIN.`,
      "Revoke all sessions for both accounts.",
      `Record ${TRANSFER_EVENT} in the existing audit log.`,
      "Verify exactly one active MAIN_ADMIN remains.",
      "Do not create or modify any invitation record.",
    ],
  };
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  if (APPLY && !CONFIRM_TRANSFER) throw new Error("Applying requires both --apply and --confirm-transfer after explicit operator approval.");
  const databaseHost = new URL(process.env.DATABASE_URL).hostname.toLowerCase();
  const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseHost);
  if (APPLY && !isLocal && !CONFIRM_PRODUCTION) throw new Error("Non-local database detected; production/staging apply also requires --confirm-production.");

  await prisma.$connect();
  if (!APPLY) {
    const snapshot = await inspect(prisma);
    console.log(JSON.stringify({ mode: "READ_ONLY_DRY_RUN", ...publicSummary(snapshot) }, (_key, value) => value instanceof Date ? value.toISOString() : value, 2));
    console.log("No records were changed. SUPER_ADMIN_GOOGLE_EMAIL was not changed.");
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const snapshot = await inspect(tx);
    const { target, current } = snapshot;
    const changedAt = new Date();
    const promoted = await tx.admin.updateMany({ where: { id: target.id, accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE" }, data: { accountRole: "MAIN_ADMIN", updatedAt: changedAt } });
    if (promoted.count !== 1) throw new Error("Target role changed during transfer; transaction aborted.");
    const demoted = await tx.admin.updateMany({ where: { id: current.id, accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE" }, data: { accountRole: "INVITED_ADMIN", updatedAt: changedAt } });
    if (demoted.count !== 1) throw new Error("Current Main Admin role changed during transfer; transaction aborted.");

    const revoked = await tx.adminSession.deleteMany({ where: { adminId: { in: [target.id, current.id] } } });
    await tx.auditLog.create({ data: {
      id: randomUUID(),
      type: TRANSFER_EVENT,
      details: `MAIN_ADMIN role transferred from ${current.adminId} to ${target.adminId}; sessions revoked for both accounts.`,
      actor: current.adminId,
      createdAt: changedAt,
    } });
    const activeMainAdminCount = await tx.admin.count({ where: { accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE" } });
    if (activeMainAdminCount !== 1) throw new Error(`Post-transfer invariant failed: found ${activeMainAdminCount} active MAIN_ADMIN accounts.`);
    return { targetEmail: target.email, targetRole: "MAIN_ADMIN", currentEmail: current.email, currentRole: "INVITED_ADMIN", revokedSessions: revoked.count, activeMainAdminCount, transferredAt: changedAt };
  }, { isolationLevel: "Serializable" });

  console.log(JSON.stringify({ mode: "TRANSFER_COMMITTED", ...result, nextStep: "Only after reviewing this result, update SUPER_ADMIN_GOOGLE_EMAIL separately." }, (_key, value) => value instanceof Date ? value.toISOString() : value, 2));
}

main().catch((error) => {
  console.error(`TRANSFER_NOT_APPLIED: ${error.message}`);
  process.exitCode = 1;
}).finally(async () => { await prisma.$disconnect(); });
