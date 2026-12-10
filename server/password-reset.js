import { randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { passwordPolicyValid } from "./admin-credentials.js";

const genericResponse = () => ({
  ok: true,
  message: "If an active Admin account matches that email, recovery instructions may be sent. Check your inbox shortly.",
});
const fail = (res, status, error) => res.status(status).json({ error });
const validEmail = (email) => typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const sameHash = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
};

/** Creates the Forgot Password HTTP handlers with injectable persistence and mail dependencies. */
export function createPasswordResetHandlers({ db, sendOtp, hashToken, hashPassword, logger = console }) {
  if (!db || typeof sendOtp !== "function" || typeof hashToken !== "function" || typeof hashPassword !== "function") {
    throw new TypeError("Password reset dependencies are required.");
  }

  async function request(req, res, next) {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      if (!validEmail(email)) return fail(res, 400, "Enter a valid registered email address.");
      const admin = await db.admin.findFirst({ where: { email, accountStatus: "ACTIVE" }, select: { id: true, email: true, name: true } });
      if (!admin) return res.status(202).json({ ...genericResponse(), requestId: randomUUID() });

      const now = new Date();
      const current = await db.adminPasswordReset.findFirst({ where: { adminId: admin.id, expiresAt: { gt: now } }, orderBy: { createdAt: "desc" } });
      if (current && (current.resendAt > now || current.resendCount >= 3)) {
        return res.status(202).json({ ...genericResponse(), requestId: current.id });
      }

      const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const challengeId = current?.id || randomUUID();
      const data = {
        otpHash: await hashToken(otp),
        resetTokenHash: null,
        expiresAt: new Date(now.getTime() + 5 * 60_000),
        resendAt: new Date(now.getTime() + 60_000),
        attempts: 0,
        resendCount: (current?.resendCount || 0) + 1,
        verifiedAt: null,
        createdAt: now,
      };
      if (current) await db.adminPasswordReset.update({ where: { id: challengeId }, data });
      else await db.adminPasswordReset.create({ data: { id: challengeId, adminId: admin.id, ...data } });

      try {
        await sendOtp({ email: admin.email, name: admin.name, otp });
      } catch (error) {
        // Keep only a bounded, non-secret diagnostic in server logs. Never log the OTP or SMTP payload.
        const code = typeof error?.code === "string" && /^[A-Z0-9_-]{1,40}$/i.test(error.code) ? error.code : "SMTP_DELIVERY_FAILED";
        logger.error("Password reset email delivery failed.", { code });
        try { await db.adminPasswordReset.deleteMany({ where: { id: challengeId, verifiedAt: null } }); }
        catch { logger.error("Password reset challenge cleanup failed."); }
        // Same status, body shape, and generic message as an unknown address.
        return res.status(202).json({ ...genericResponse(), requestId: randomUUID() });
      }
      return res.status(202).json({ ...genericResponse(), requestId: challengeId });
    } catch (err) { next(err); }
  }

  async function verify(req, res, next) {
    try {
      const requestId = String(req.body?.requestId || "");
      const otp = String(req.body?.otp || "");
      if (!/^[0-9a-f-]{36}$/i.test(requestId) || !/^\d{6}$/.test(otp)) return fail(res, 400, "Enter the six-digit code from your email.");
      const challenge = await db.adminPasswordReset.findUnique({ where: { id: requestId } });
      if (!challenge || challenge.expiresAt <= new Date() || challenge.verifiedAt || challenge.attempts >= 5) return fail(res, 400, "This code is invalid or expired. Request a new code.");
      const claimedAttempt = await db.adminPasswordReset.updateMany({ where: { id: requestId, verifiedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } }, data: { attempts: { increment: 1 } } });
      if (!claimedAttempt.count) return fail(res, 400, "This code is invalid or expired. Request a new code.");
      if (!sameHash(challenge.otpHash, await hashToken(otp))) return fail(res, 400, "The verification code is incorrect.");
      const resetToken = randomBytes(32).toString("base64url");
      const verifiedAt = new Date();
      const updated = await db.adminPasswordReset.updateMany({ where: { id: requestId, otpHash: challenge.otpHash, verifiedAt: null, expiresAt: { gt: verifiedAt } }, data: { verifiedAt, resetTokenHash: await hashToken(resetToken) } });
      if (!updated.count) return fail(res, 400, "This code is invalid or expired. Request a new code.");
      return res.json({ ok: true, resetToken });
    } catch (err) { next(err); }
  }

  async function complete(req, res, next) {
    try {
      const { resetToken, newPassword } = req.body || {};
      if (typeof resetToken !== "string" || !/^[A-Za-z0-9_-]{40,64}$/.test(resetToken)) return fail(res, 400, "Password reset session is invalid or expired. Start again.");
      if (!passwordPolicyValid(newPassword)) return fail(res, 400, "Use at least 14 characters with uppercase, lowercase, a number, and a symbol.");
      const resetTokenHash = await hashToken(resetToken);
      const reset = await db.adminPasswordReset.findFirst({ where: { resetTokenHash, verifiedAt: { not: null }, expiresAt: { gt: new Date() } } });
      if (!reset) return fail(res, 400, "Password reset session is invalid or expired. Start again.");
      const credentials = await hashPassword(newPassword);
      const changedAt = new Date();
      const done = await db.$transaction(async tx => {
        const consumed = await tx.adminPasswordReset.updateMany({ where: { id: reset.id, resetTokenHash, verifiedAt: { not: null }, expiresAt: { gt: changedAt } }, data: { resetTokenHash: null, otpHash: `used-${randomUUID()}` } });
        if (!consumed.count) return false;
        await tx.admin.update({ where: { id: reset.adminId }, data: { ...credentials, mustChangePassword: false, updatedAt: changedAt } });
        await tx.adminSession.deleteMany({ where: { adminId: reset.adminId } });
        await tx.adminPasswordReset.deleteMany({ where: { adminId: reset.adminId } });
        const admin = await tx.admin.findUnique({ where: { id: reset.adminId }, select: { adminId: true } });
        await tx.auditLog.create({ data: { id: randomUUID(), type: "password.reset", details: "Admin password reset", actor: admin?.adminId || "admin", createdAt: changedAt } });
        return true;
      });
      if (!done) return fail(res, 400, "Password reset session is invalid or expired. Start again.");
      return res.json({ ok: true });
    } catch (err) { next(err); }
  }

  return { request, verify, complete };
}
