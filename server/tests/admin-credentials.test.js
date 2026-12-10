import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { buildAdminCredentialsEmail } from "../admin-mail.js";
import { generateTemporaryPassword, invitedAdminAccountData, passwordPolicyValid, validateAdminCredentialsInput, validatePasswordChangeInput } from "../admin-credentials.js";

test("Admin credential input is normalized and enforces password confirmation and complexity", () => {
  const input = { name: "  Invited Person  ", email: "  PERSON@example.com ", password: "Temporary-Password!57", confirmPassword: "Temporary-Password!57" };
  assert.deepEqual(validateAdminCredentialsInput(input).value, { name: "Invited Person", email: "person@example.com", password: input.password });
  assert.match(validateAdminCredentialsInput({ ...input, confirmPassword: "different" }).error, /do not match/);
  assert.match(validateAdminCredentialsInput({ ...input, password: "weak", confirmPassword: "weak" }).error, /14 characters/);
  assert.equal(validateAdminCredentialsInput({ ...input, name: "  " }).value, undefined);
});

test("generated temporary passwords satisfy the existing password policy", () => {
  const password = generateTemporaryPassword();
  assert.equal(password.length, 32);
  assert.equal(passwordPolicyValid(password), true);
});

test("new invited account data is active, restricted by role, and can use its login password immediately", () => {
  const data = invitedAdminAccountData({ id: "id", adminId: "admin-id", email: "person@example.com", name: "Person", credentials: { salt: "salt-hash-input", hash: "password-hash" } });
  assert.equal(data.accountRole, "INVITED_ADMIN");
  assert.equal(data.accountStatus, "ACTIVE");
  assert.equal(data.mustChangePassword, false);
  assert.equal(Object.hasOwn(data, "password"), false);
  assert.equal(data.hash, "password-hash");
});

test("password change validates current password presence, strength, and confirmation", () => {
  const input = { currentPassword: "Temporary-Password!57", newPassword: "Secure-New-Password!57", confirmPassword: "Secure-New-Password!57" };
  assert.deepEqual(validatePasswordChangeInput(input).value, { currentPassword: input.currentPassword, newPassword: input.newPassword });
  assert.match(validatePasswordChangeInput({ ...input, confirmPassword: "different" }).error, /do not match/);
  assert.match(validatePasswordChangeInput({ ...input, newPassword: "weak", confirmPassword: "weak" }).error, /14 characters/);
  assert.match(validatePasswordChangeInput({ ...input, currentPassword: "" }).error, /current password/);
});

test("all Admin roles default to the dashboard after login and session restoration", async () => {
  const source = await readFile(new URL("../../src/pages/Admin.tsx", import.meta.url), "utf8");
  const backend = await readFile(new URL("../index.js", import.meta.url), "utf8");
  assert.equal(source.includes("mustChangePassword"), false);
  assert.equal(source.includes("Change your temporary password"), false);
  assert.equal((source.match(/setActiveTab\("dashboard"\)/g) || []).length >= 2, true);
  assert.match(backend, /const destination = "\/admin\/dashboard";/);
  assert.equal(backend.includes('admin.accountRole === "MAIN_ADMIN" ? "/admin/dashboard" : "/admin/leads"'), false);
});

test("credential email includes login details, optional password-change guidance, and escapes HTML data", () => {
  const password = "Temporary-Password!57";
  const email = buildAdminCredentialsEmail({ email: "person@example.com", name: "<Admin>", password, loginUrl: "http://localhost:5173/admin" });
  assert.equal(email.subject.includes(password), false);
  assert.equal(email.text.includes(password), true);
  assert.equal(email.html.includes(password), true);
  assert.equal(email.html.includes("&lt;Admin&gt;"), true);
  assert.equal(email.html.includes("change this temporary password anytime"), true);
  assert.equal(email.text.includes("Never share your password"), true);
});
