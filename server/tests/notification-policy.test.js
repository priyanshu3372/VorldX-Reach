import test from "node:test";
import assert from "node:assert/strict";
import { canReceiveNotification, publicRequestNotificationType } from "../notification-policy.js";

test("external submissions reach active admins with one stable category per workflow", () => {
  assert.equal(canReceiveNotification({ accountStatus: "ACTIVE", accountRole: "INVITED_ADMIN", adminId: "a1", type: "DEMO_REQUEST" }), true);
  assert.equal(publicRequestNotificationType("BOOK_DEMO"), "DEMO_REQUEST");
  assert.equal(publicRequestNotificationType("GET_STARTED"), "GET_STARTED");
  assert.equal(publicRequestNotificationType("CONTACT"), "WEBSITE_ENQUIRY");
  assert.equal(publicRequestNotificationType("UNKNOWN"), null);
});

test("admin activity reaches only another active Main Admin, never its actor", () => {
  const allowed = { accountStatus: "ACTIVE", accountRole: "MAIN_ADMIN", adminId: "main-2", type: "ADMIN_ACTIVITY", actorAdminId: "main-1" };
  assert.equal(canReceiveNotification(allowed), true);
  assert.equal(canReceiveNotification({ ...allowed, adminId: "main-1" }), false);
  assert.equal(canReceiveNotification({ ...allowed, accountRole: "INVITED_ADMIN" }), false);
  assert.equal(canReceiveNotification({ ...allowed, accountStatus: "DEACTIVATED" }), false);
});

test("inactive accounts and actors never receive notifications", () => {
  assert.equal(canReceiveNotification({ accountStatus: "DEACTIVATED", accountRole: "INVITED_ADMIN", adminId: "a2", type: "JOB_APPLICATION" }), false);
  assert.equal(canReceiveNotification({ accountStatus: "ACTIVE", accountRole: "INVITED_ADMIN", adminId: "a2", actorAdminId: "a2", type: "JOB_APPLICATION" }), false);
});
