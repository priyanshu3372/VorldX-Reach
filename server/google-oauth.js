import { createHash, createPublicKey, createVerify } from "node:crypto";

export class GoogleOAuthError extends Error {
  constructor(code) {
    super(code);
    this.name = "GoogleOAuthError";
    this.code = code;
  }
}

export const ADMIN_ROLE_PERMISSIONS = Object.freeze({
  MAIN_ADMIN: Object.freeze(["adminManagement", "systemSettings"]),
  INVITED_ADMIN: Object.freeze([]),
});

export function hasAdminPermission(accountRole, permission) {
  return ADMIN_ROLE_PERMISSIONS[accountRole]?.includes(permission) === true;
}

export function adminSessionPrincipal(adminRecord) {
  if (!adminRecord || adminRecord.accountStatus !== "ACTIVE" || !Object.hasOwn(ADMIN_ROLE_PERMISSIONS, adminRecord.accountRole)) return null;
  return {
    id: adminRecord.id,
    adminId: adminRecord.adminId,
    email: adminRecord.email,
    name: adminRecord.name || adminRecord.email.split("@")[0],
    accountRole: adminRecord.accountRole,
  };
}

export function isAuthorizedGoogleAdmin(identity, adminRecord) {
  const verifiedEmail = String(identity?.email || "").trim().toLowerCase();
  const adminEmail = String(adminRecord?.email || "").trim().toLowerCase();
  return Boolean(verifiedEmail && verifiedEmail === adminEmail && adminSessionPrincipal(adminRecord));
}

const jsonPart = (value) => {
  try { return JSON.parse(Buffer.from(value, "base64url").toString("utf8")); }
  catch { throw new GoogleOAuthError("INVALID_TOKEN"); }
};

export function googleOAuthConfiguration(env = process.env) {
  const clientId = String(env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = String(env.GOOGLE_CLIENT_SECRET || "").trim();
  const redirectUri = String(env.GOOGLE_REDIRECT_URI || "").trim();
  let parsedRedirect;
  try { parsedRedirect = new URL(redirectUri); } catch { return null; }
  const localHttp = parsedRedirect.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsedRedirect.hostname);
  const exactCallback = parsedRedirect.pathname === "/api/auth/google/callback" && !parsedRedirect.search && !parsedRedirect.hash;
  if (!clientId || !clientSecret || !exactCallback || (!localHttp && parsedRedirect.protocol !== "https:")) return null;
  return { clientId, clientSecret, redirectUri };
}

export function googleAuthorizationUrl({ clientId, redirectUri, state, nonce, codeVerifier }) {
  const challenge = createHash("sha256").update(codeVerifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.toString();
}

export async function exchangeGoogleAuthorizationCode({ code, codeVerifier, clientId, clientSecret, redirectUri, fetchImpl = fetch }) {
  let response;
  try {
    response = await fetchImpl("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { throw new GoogleOAuthError("PROVIDER_FAILURE"); }
  if (!response.ok) throw new GoogleOAuthError("PROVIDER_FAILURE");
  let body;
  try { body = await response.json(); } catch { throw new GoogleOAuthError("PROVIDER_FAILURE"); }
  if (typeof body?.id_token !== "string") throw new GoogleOAuthError("PROVIDER_FAILURE");
  return body.id_token;
}

export async function verifyGoogleIdToken(idToken, { clientId, nonce, fetchImpl = fetch, now = Date.now() }) {
  if (typeof idToken !== "string" || idToken.length > 16384) throw new GoogleOAuthError("INVALID_TOKEN");
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new GoogleOAuthError("INVALID_TOKEN");
  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  const header = jsonPart(encodedHeader);
  const claims = jsonPart(encodedClaims);
  if (header?.alg !== "RS256" || typeof header.kid !== "string") throw new GoogleOAuthError("INVALID_TOKEN");

  let keysResponse;
  try { keysResponse = await fetchImpl("https://www.googleapis.com/oauth2/v3/certs", { signal: AbortSignal.timeout(10000) }); }
  catch { throw new GoogleOAuthError("PROVIDER_FAILURE"); }
  if (!keysResponse.ok) throw new GoogleOAuthError("PROVIDER_FAILURE");
  let keys;
  try { keys = await keysResponse.json(); } catch { throw new GoogleOAuthError("PROVIDER_FAILURE"); }
  const jwk = Array.isArray(keys?.keys) ? keys.keys.find((key) => key.kid === header.kid && key.kty === "RSA" && key.use === "sig") : null;
  if (!jwk) throw new GoogleOAuthError("INVALID_TOKEN");

  let signatureValid = false;
  try {
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${encodedHeader}.${encodedClaims}`);
    verifier.end();
    signatureValid = verifier.verify(createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(encodedSignature, "base64url"));
  } catch { throw new GoogleOAuthError("INVALID_TOKEN"); }
  if (!signatureValid) throw new GoogleOAuthError("INVALID_TOKEN");

  const issuerValid = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  const audienceValid = claims.aud === clientId || (Array.isArray(claims.aud) && claims.aud.includes(clientId));
  const expirationValid = Number.isFinite(claims.exp) && claims.exp * 1000 > now;
  const issuedAtValid = Number.isFinite(claims.iat) && claims.iat * 1000 <= now + 120000;
  const authorizedPartyValid = !Array.isArray(claims.aud) || claims.aud.length <= 1 || claims.azp === clientId;
  if (!issuerValid || !audienceValid || !expirationValid || !issuedAtValid || !authorizedPartyValid || claims.nonce !== nonce || typeof claims.sub !== "string" || !claims.sub) {
    throw new GoogleOAuthError("INVALID_TOKEN");
  }
  if (claims.email_verified !== true) throw new GoogleOAuthError("UNVERIFIED_EMAIL");
  if (typeof claims.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claims.email.trim())) throw new GoogleOAuthError("INVALID_TOKEN");
  return { subject: claims.sub, email: claims.email.trim().toLowerCase(), name: typeof claims.name === "string" ? claims.name : "" };
}

