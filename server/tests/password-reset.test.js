import assert from "node:assert/strict";
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import test from "node:test";
import { passwordPolicyValid } from "../admin-credentials.js";
import { createPasswordResetHandlers } from "../password-reset.js";

const scrypt = promisify(scryptCallback);
const originalPassword = "Original-Password!57";
const nextPassword = "Brand-New-Password!57";
const genericMessage = "If an active Admin account matches that email, recovery instructions may be sent. Check your inbox shortly.";
const idA = "11111111-1111-4111-8111-111111111111";
const idB = "22222222-2222-4222-8222-222222222222";
const sessionIdA = "session-a";
const sessionIdB = "session-b";

async function testHashPassword(password, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: (await scrypt(password, salt, 64)).toString("hex") };
}
async function testVerifyPassword(password, record) {
  const actual = Buffer.from((await scrypt(password, record.salt, 64)).toString("hex"));
  const expected = Buffer.from(record.hash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
const hashToken = async (value) => createHmac("sha256", "test-only-key-not-a-secret").update(value).digest("hex");

function matches(record, where = {}) {
  for (const [key, value] of Object.entries(where)) {
    if (value && typeof value === "object" && !(value instanceof Date)) {
      if ("gt" in value && !(record[key] > value.gt)) return false;
      if ("lt" in value && !(record[key] < value.lt)) return false;
      if ("not" in value && record[key] === value.not) return false;
    } else if (record[key] !== value) return false;
  }
  return true;
}

async function fixture({ mail } = {}) {
  const password = await testHashPassword(originalPassword);
  const state = {
    admins: [
      { id: "admin-a", adminId: "VRX-A", email: "a@example.test", name: "Admin A", accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE", ...password },
      { id: "admin-b", adminId: "VRX-B", email: "b@example.test", name: "Admin B", accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE", ...(await testHashPassword("Other-Password!57")) },
    ],
    resets: [],
    sessions: [{ id: sessionIdA, adminId: "admin-a" }, { id: sessionIdB, adminId: "admin-a" }, { id: "session-b", adminId: "admin-b" }],
    audits: [],
    mail: [],
    logs: [],
  };

  const tx = {
    admin: {
      findFirst: async ({ where }) => state.admins.find((record) => matches(record, where)) || null,
      update: async ({ where, data }) => {
        const record = state.admins.find((item) => item.id === where.id);
        if (!record) throw new Error("Admin missing");
        Object.assign(record, data);
        return record;
      },
      findUnique: async ({ where }) => state.admins.find((record) => matches(record, where)) || null,
    },
    adminPasswordReset: {
      findFirst: async ({ where }) => state.resets.find((record) => matches(record, where)) || null,
      findUnique: async ({ where }) => state.resets.find((record) => matches(record, where)) || null,
      create: async ({ data }) => { state.resets.push({ ...data }); return data; },
      update: async ({ where, data }) => {
        const record = state.resets.find((item) => matches(item, where));
        if (!record) throw new Error("Reset missing");
        Object.assign(record, data);
        return record;
      },
      updateMany: async ({ where, data }) => {
        const record = state.resets.find((item) => matches(item, where));
        if (!record) return { count: 0 };
        for (const [key, value] of Object.entries(data)) record[key] = value?.increment ? record[key] + value.increment : value;
        return { count: 1 };
      },
      deleteMany: async ({ where }) => {
        const before = state.resets.length;
        state.resets = state.resets.filter((record) => !matches(record, where));
        return { count: before - state.resets.length };
      },
    },
    adminSession: { deleteMany: async ({ where }) => {
      const before = state.sessions.length;
      state.sessions = state.sessions.filter((record) => !matches(record, where));
      return { count: before - state.sessions.length };
    } },
    auditLog: { create: async ({ data }) => { state.audits.push(data); return data; } },
  };
  const db = { ...tx, $transaction: async (callback) => callback(tx) };
  const sendOtp = mail || (async (message) => { state.mail.push(message); });
  const handlers = createPasswordResetHandlers({ db, sendOtp, hashToken, hashPassword: testHashPassword, logger: { error: (...args) => state.logs.push(args) } });
  return { state, handlers };
}

async function invoke(handler, body = {}) {
  const result = { status: 200, body: null, nextError: null };
  const res = {
    status(status) { result.status = status; return this; },
    json(bodyValue) { result.body = bodyValue; return this; },
  };
  await handler({ body }, res, (error) => { result.nextError = error; });
  if (result.nextError) throw result.nextError;
  return result;
}

async function beginReset(handlers, email = "a@example.test") {
  const response = await invoke(handlers.request, { email });
  assert.equal(response.status, 202);
  return response;
}

test("unknown email receives generic response and no OTP is sent", async () => {
  const { state, handlers } = await fixture();
  const result = await beginReset(handlers, "unknown@example.test");
  assert.equal(result.body.message, genericMessage);
  assert.equal(state.mail.length, 0);
  assert.equal(state.resets.length, 0);
});

test("active account creates hashed OTP challenge and sends OTP through injected mailer", async () => {
  const { state, handlers } = await fixture();
  const result = await beginReset(handlers);
  assert.equal(result.body.message, genericMessage);
  assert.equal(state.mail.length, 1);
  assert.equal(state.mail[0].email, "a@example.test");
  assert.match(state.mail[0].otp, /^\d{6}$/);
  assert.notEqual(state.resets[0].otpHash, state.mail[0].otp);
  assert.equal(state.resets[0].otpHash, await hashToken(state.mail[0].otp));
  assert.equal(state.resets[0].resendCount, 1);
  assert.ok(state.resets[0].expiresAt > new Date());
});

test("SMTP failure returns same public status and generic response as unknown email", async () => {
  const unknown = await fixture();
  const failure = await fixture({ mail: async () => { const error = new Error("private SMTP diagnostic"); error.code = "SMTP_REJECTED"; throw error; } });
  const [unknownResult, failureResult] = await Promise.all([
    beginReset(unknown.handlers, "unknown@example.test"),
    beginReset(failure.handlers),
  ]);
  assert.equal(unknownResult.status, 202);
  assert.equal(failureResult.status, 202);
  assert.deepEqual({ ...failureResult.body, requestId: "same" }, { ...unknownResult.body, requestId: "same" });
  assert.match(failureResult.body.requestId, /^[0-9a-f-]{36}$/i);
  assert.equal(failure.state.resets.length, 0);
  assert.equal(failure.state.logs[0][0], "Password reset email delivery failed.");
  assert.equal(JSON.stringify(failure.state.logs).includes("private SMTP diagnostic"), false);
});

test("incorrect OTP is rejected and consumes one attempt; expired OTP is rejected", async () => {
  const { state, handlers } = await fixture();
  const request = await beginReset(handlers);
  const wrong = await invoke(handlers.verify, { requestId: request.body.requestId, otp: "999999" });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.error, "The verification code is incorrect.");
  assert.equal(state.resets[0].attempts, 1);
  state.resets[0].expiresAt = new Date(Date.now() - 1);
  const expired = await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp });
  assert.equal(expired.status, 400);
  assert.equal(state.resets[0].attempts, 1);
});

test("OTP verification stops at maximum attempts", async () => {
  const { state, handlers } = await fixture();
  const request = await beginReset(handlers);
  for (let i = 0; i < 5; i += 1) assert.equal((await invoke(handlers.verify, { requestId: request.body.requestId, otp: "999999" })).status, 400);
  assert.equal(state.resets[0].attempts, 5);
  const sixth = await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp });
  assert.equal(sixth.status, 400);
  assert.equal(state.resets[0].attempts, 5);
});

test("resend cooldown prevents another OTP from being sent", async () => {
  const { state, handlers } = await fixture();
  const first = await beginReset(handlers);
  const second = await beginReset(handlers);
  assert.equal(second.body.message, genericMessage);
  assert.equal(second.body.requestId, first.body.requestId);
  assert.equal(state.mail.length, 1);
  assert.equal(state.resets[0].resendCount, 1);
});

test("successful OTP verification creates a hashed reset token and is one-time", async () => {
  const { state, handlers } = await fixture();
  const request = await beginReset(handlers);
  const verified = await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp });
  assert.equal(verified.status, 200);
  assert.match(verified.body.resetToken, /^[A-Za-z0-9_-]{40,64}$/);
  assert.notEqual(state.resets[0].resetTokenHash, verified.body.resetToken);
  assert.equal(state.resets[0].resetTokenHash, await hashToken(verified.body.resetToken));
  assert.ok(state.resets[0].verifiedAt instanceof Date);
  assert.equal((await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp })).status, 400);
});

test("password reset updates hash, preserves role/status, revokes sessions and rejects token replay", async () => {
  const { state, handlers } = await fixture();
  const request = await beginReset(handlers);
  const verified = await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp });
  const adminBefore = { ...state.admins[0] };
  assert.equal(passwordPolicyValid(nextPassword), true);
  const completed = await invoke(handlers.complete, { resetToken: verified.body.resetToken, newPassword: nextPassword });
  assert.equal(completed.status, 200);
  assert.equal(await testVerifyPassword(nextPassword, state.admins[0]), true);
  assert.equal(await testVerifyPassword(originalPassword, state.admins[0]), false);
  assert.notEqual(state.admins[0].hash, adminBefore.hash);
  assert.equal(state.admins[0].accountRole, adminBefore.accountRole);
  assert.equal(state.admins[0].accountStatus, adminBefore.accountStatus);
  assert.deepEqual(state.sessions.map((item) => item.adminId), ["admin-b"]);
  assert.equal(state.resets.length, 0);
  assert.equal((await invoke(handlers.complete, { resetToken: verified.body.resetToken, newPassword: nextPassword })).status, 400);
});

test("one Admin's recovery challenge cannot reset another Admin's account", async () => {
  const { state, handlers } = await fixture();
  const adminBPasswordBefore = { ...state.admins.find((admin) => admin.id === "admin-b") };
  const request = await beginReset(handlers, "a@example.test");
  const verified = await invoke(handlers.verify, { requestId: request.body.requestId, otp: state.mail[0].otp });
  const completed = await invoke(handlers.complete, { resetToken: verified.body.resetToken, newPassword: nextPassword, adminId: "admin-b" });
  assert.equal(completed.status, 200);
  const adminB = state.admins.find((admin) => admin.id === "admin-b");
  assert.equal(adminB.hash, adminBPasswordBefore.hash);
  assert.equal(adminB.salt, adminBPasswordBefore.salt);
  assert.equal(await testVerifyPassword("Other-Password!57", adminB), true);
});
