import test from "node:test";
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync, createHash } from "node:crypto";
import {
  exchangeGoogleAuthorizationCode,
  adminSessionPrincipal,
  googleAuthorizationUrl,
  googleOAuthConfiguration,
  GoogleOAuthError,
  hasAdminPermission,
  isAuthorizedGoogleAdmin,
  verifyGoogleIdToken,
} from "../google-oauth.js";

const clientId = "admin-test.apps.googleusercontent.com";
const nonce = "nonce-for-test";
const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...pair.publicKey.export({ format: "jwk" }), kid: "test-key", use: "sig", alg: "RS256" };

function signedToken(claimOverrides = {}, headerOverrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-key", ...headerOverrides })).toString("base64url");
  const claims = Buffer.from(JSON.stringify({
    iss: "https://accounts.google.com", aud: clientId, exp: now + 300, iat: now - 10,
    nonce, sub: "google-user-123", email: "root@example.com", email_verified: true, name: "Root Admin",
    ...claimOverrides,
  })).toString("base64url");
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  signer.end();
  return `${header}.${claims}.${signer.sign(pair.privateKey, "base64url")}`;
}

const jwksFetch = async () => ({ ok: true, json: async () => ({ keys: [jwk] }) });

test("Google OAuth config requires backend credentials and secure exact callback, not a designated email", () => {
  assert.equal(googleOAuthConfiguration({}), null);
  assert.ok(googleOAuthConfiguration({
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: "server-only-test-secret",
    GOOGLE_REDIRECT_URI: "http://localhost:4000/api/auth/google/callback",
  }));
  assert.equal(googleOAuthConfiguration({
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: "server-only-test-secret",
    GOOGLE_REDIRECT_URI: "http://example.com/api/auth/google/callback",
  }), null);
  assert.equal(googleOAuthConfiguration({
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: "server-only-test-secret",
    GOOGLE_REDIRECT_URI: "https://example.com/other/callback",
  }), null);
});

test("authorization URL uses state, nonce and S256 PKCE without exposing the verifier", () => {
  const url = new URL(googleAuthorizationUrl({ clientId, redirectUri: "http://localhost:4000/api/auth/google/callback", state: "state", nonce, codeVerifier: "private-verifier" }));
  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.searchParams.get("state"), "state");
  assert.equal(url.searchParams.get("nonce"), nonce);
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("code_challenge"), createHash("sha256").update("private-verifier").digest("base64url"));
  assert.equal(url.searchParams.has("code_verifier"), false);
});

test("valid Google ID token verifies signature and required OIDC claims", async () => {
  const identity = await verifyGoogleIdToken(signedToken({ email: " ROOT@Example.com " }), { clientId, nonce, fetchImpl: jwksFetch });
  assert.deepEqual(identity, { subject: "google-user-123", email: "root@example.com", name: "Root Admin" });
});

test("Google ID token rejects unverified email", async () => {
  await assert.rejects(
    verifyGoogleIdToken(signedToken({ email_verified: false }), { clientId, nonce, fetchImpl: jwksFetch }),
    (error) => error instanceof GoogleOAuthError && error.code === "UNVERIFIED_EMAIL",
  );
});

test("active existing Admin authorization follows normalized database email and current role", () => {
  const identity = { email: "root@example.com" };
  const mainAdmin = { email: "ROOT@example.com", accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE" };
  assert.equal(isAuthorizedGoogleAdmin(identity, mainAdmin), true);
  assert.equal(isAuthorizedGoogleAdmin({ email: "other@example.com" }, mainAdmin), false);
  assert.equal(isAuthorizedGoogleAdmin(identity, { ...mainAdmin, accountStatus: "DEACTIVATED" }), false);
  assert.equal(isAuthorizedGoogleAdmin(identity, { ...mainAdmin, email: "other@example.com" }), false);

  const invitedAdmin = {
    email: "INVITED@example.com", accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE",
  };
  assert.equal(isAuthorizedGoogleAdmin({ email: " invited@example.com " }, invitedAdmin), true);
  assert.equal(invitedAdmin.accountRole, "INVITED_ADMIN", "Google authorization must not promote roles");
  assert.equal(isAuthorizedGoogleAdmin({ email: "different@example.com" }, invitedAdmin), false);
  assert.equal(isAuthorizedGoogleAdmin({ email: "invited@example.com" }, null), false);
  assert.equal(isAuthorizedGoogleAdmin({ email: "invited@example.com" }, { ...invitedAdmin, accountStatus: "SUSPENDED" }), false);
  assert.equal(isAuthorizedGoogleAdmin({ email: "invited@example.com" }, { ...invitedAdmin, accountRole: "UNKNOWN" }), false);
});

test("role permissions and session principal reflect the latest active database role", () => {
  const main = { id: "admin-1", email: "root@example.com", accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE" };
  const invited = { ...main, accountRole: "INVITED_ADMIN" };
  assert.equal(hasAdminPermission(adminSessionPrincipal(main)?.accountRole, "adminManagement"), true);
  assert.equal(hasAdminPermission(adminSessionPrincipal(main)?.accountRole, "systemSettings"), true);
  assert.equal(hasAdminPermission(adminSessionPrincipal(invited)?.accountRole, "adminManagement"), false);
  assert.equal(hasAdminPermission(adminSessionPrincipal(invited)?.accountRole, "systemSettings"), false);
  assert.equal(adminSessionPrincipal({ ...main, accountRole: "OTHER_ROLE" }), null);
  assert.equal(adminSessionPrincipal({ ...invited, accountStatus: "INACTIVE" }), null);
});

test("Google ID token rejects wrong audience, nonce, issuer, expired token and invalid signature", async () => {
  const rejected = [
    signedToken({ aud: "another-client" }),
    signedToken({ nonce: "wrong-nonce" }),
    signedToken({ iss: "https://evil.example" }),
    signedToken({ exp: Math.floor(Date.now() / 1000) - 1 }),
    signedToken({}, { kid: "unknown-key" }),
  ];
  for (const token of rejected) await assert.rejects(verifyGoogleIdToken(token, { clientId, nonce, fetchImpl: jwksFetch }), GoogleOAuthError);
});

test("authorization code exchange stays server-side and returns only the ID token", async () => {
  let request;
  const idToken = signedToken();
  const result = await exchangeGoogleAuthorizationCode({
    code: "one-time-code", codeVerifier: "private-verifier", clientId,
    clientSecret: "server-only-test-secret", redirectUri: "http://localhost:4000/api/auth/google/callback",
    fetchImpl: async (url, options) => { request = { url, options }; return { ok: true, json: async () => ({ id_token: idToken, access_token: "unused-access-token" }) }; },
  });
  assert.equal(result, idToken);
  assert.equal(request.url, "https://oauth2.googleapis.com/token");
  assert.equal(new URLSearchParams(request.options.body).get("client_secret"), "server-only-test-secret");
  assert.equal(new URLSearchParams(request.options.body).get("code_verifier"), "private-verifier");
});
