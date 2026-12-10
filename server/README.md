# VorldX Reach Admin API

The API uses PostgreSQL through Prisma ORM. MongoDB is not used by the running API. The MongoDB driver remains a development dependency only for the one-time, read-only migration script and can be removed after reconciliation is verified.

## Windows setup

1. Install PostgreSQL for Windows and start the PostgreSQL service. Open PowerShell and create the database:

   ```powershell
   psql -U postgres -h localhost -p 5432 -c "CREATE ROLE vorldx_app LOGIN PASSWORD 'REPLACE_WITH_A_LONG_PASSWORD';"
   psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE vorldx_reach OWNER vorldx_app;"
   ```

   If the role or database already exists, keep it and do not run the corresponding create command again.

2. Copy `server/.env.example` to `server/.env`. Set `DATABASE_URL` to the PostgreSQL URL, URL-encoding special characters in the password. For local PostgreSQL, use:

   ```text
   postgresql://vorldx_app:YOUR_URL_ENCODED_PASSWORD@localhost:5432/vorldx_reach?schema=public&connection_limit=10&pool_timeout=20
   ```

   For hosted PostgreSQL, use the provider’s pooled connection URL for the API and include its required TLS parameters. Keep this URL server-side.

3. From `server`, install packages, generate Prisma Client, and apply the checked-in migrations (including the shared API rate-limit table):

   ```powershell
   npm install
   npm run db:generate
   npm run db:migrate:deploy
   ```

4. **Before starting the API, migrate existing MongoDB data if it must be retained.** Keep MongoDB available, place the existing source connection in `MONGO_SOURCE_URI` and database name in `MONGO_SOURCE_DATABASE` in `server/.env`, then run:

   ```powershell
   npm run db:import-mongo
   ```

   This importer only reads MongoDB. It preserves Mongo `_id` values as PostgreSQL string IDs, preserves application-to-job links and resume bytes, and skips conflicting target records so it can be rerun. Review all reported `source`, `inserted`, and `target` counts and the orphan-link count. Do not remove the source settings or MongoDB until the report reconciles and the application has been verified against PostgreSQL.

5. If migrating an existing installation, the existing Admin account and password hash are migrated. Keep the existing `SESSION_SECRET` unchanged during cutover if you want existing Admin cookies to remain valid; sessions and token hashes are migrated. For a fresh PostgreSQL database only, set `ADMIN_EMAIL` and a unique `ADMIN_INITIAL_PASSWORD` of at least 14 characters; the API creates that first Admin when it starts. Do not set a new initial password expecting it to replace an imported account.

6. From `server`, run `npm run dev`. In a second PowerShell window, from the repository root, run `npm run dev`. Vite proxies `/api` to `localhost:4000`.

## Production security settings

- Set `NODE_ENV=production`, use HTTPS, configure `WEB_ORIGINS` as a comma-separated list of exact HTTPS frontend origins, and use a random `SESSION_SECRET` with at least 32 characters. The API refuses production startup if these origin settings are invalid.
- `COOKIE_SECURE` is enforced in production. Keep `COOKIE_SAME_SITE=Lax` unless the deployment requires cross-site cookies; `None` is rejected unless secure cookies are enabled.
- `TRUST_PROXY_HOPS` defaults to `0`. Set it to the exact number of trusted reverse-proxy hops only when the API cannot be reached directly around that proxy. A wrong value can let clients spoof their IP or collapse all clients into one rate-limit identity.
- Public submissions, login, reset, and invitation endpoints use atomic PostgreSQL-backed IP rate limits shared across API instances. Their IP-derived keys are HMACed with `SESSION_SECRET`; raw IP addresses are not stored in the rate-limit table. Apply migrations before starting the API.
- Static hosting headers deny framing to reduce clickjacking. Do not remove the `Content-Security-Policy: frame-ancestors 'none'` or `X-Frame-Options: DENY` headers.

## Data model

Prisma migrations create Admin, AdminSession, Lead, Job, JobApplication, WebsiteContent, SiteSettings, and AuditLog tables, with foreign keys, unique constraints, indexes, timestamps, and JSON fields for existing flexible content. Job applications reference jobs with `ON DELETE SET NULL`; the Admin UI continues to soft-delete jobs and preserves their applications. Session tokens remain hashed and HttpOnly-cookie based, with the existing CSRF check.

## Google Sheets applications

Google Sheets sync requires server-side `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SHEETS_SPREADSHEET_ID`, and `GOOGLE_SHEETS_RANGE`. Share the sheet with the service account. Google Forms responses are not automatically copied to the database unless this sync is configured and run.

## Admin Management and invitations

The `20261124000000_admin_management` migration adds a unique Admin ID, phone, display role, account role/status, invitation timestamps, and last-login timestamp to existing Admin accounts. It preserves every Admin and password hash, assigning the earliest existing account as `MAIN_ADMIN`; remaining existing accounts stay active as `INVITED_ADMIN`. A fresh database creates its first configured account as `MAIN_ADMIN`.

Configure these values in `server/.env` before sending invitations. Gmail SMTP must use `smtp.gmail.com` with port `465` and `SMTP_SECURE=true`, or port `587` and `SMTP_SECURE=false` (STARTTLS). For Gmail accounts with two-step verification, create a Google App Password and use it as `SMTP_PASS`; do not use the account's regular password. The API validates the configuration at startup and logs only whether it is valid, never credentials. The web base URL must use HTTPS outside localhost.

```text
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-character-google-app-password
SMTP_FROM_EMAIL=your-gmail-address@gmail.com
SMTP_FROM_NAME=VorldX Reach
WEB_BASE_URL=https://www.vorldxreach.com
```

SMTP credentials remain on the API server. At startup the API validates the configuration and, when valid, checks the Gmail SMTP connection and authentication without sending a message. MAIN_ADMIN creates an ACTIVE `INVITED_ADMIN` account with a supplied password; the password is hashed before storage, and a credentials email is sent to that account's email address. If email delivery fails, account creation is reported separately from delivery, and MAIN_ADMIN can generate a new temporary password and retry delivery. Invited Admins can sign in immediately and may change their password later from Profile → Security. The application never logs or returns the plaintext password.

The existing `/api/auth/login` endpoint accepts either Admin ID or email and creates the existing hashed, HttpOnly-cookie session. The authenticated database role determines dashboard routing and API permissions. Main Admin-only account APIs are under `/api/admin/admin-management`: `GET` and `POST /`, `GET /:id`, `POST /:id/credentials/regenerate`, and `PATCH /:id/status`. Every account-management endpoint checks `MAIN_ADMIN` on the server. Invited Admins can change their password under Profile → Security; the server verifies the current password, hashes the new password, rotates the current session and signs out other sessions. Deactivation removes that Admin's active sessions, and session middleware checks account status and role on every request. Existing invitation tables and rows remain available as historical records; the token-based acceptance endpoints are disabled.

## Main Admin Google Sign-In

Google Sign-In is an optional Authorization Code flow with PKCE. The API validates one-time state and nonce, exchanges the code server-side, verifies the ID-token signature against Google's published keys, then checks issuer, audience, expiry, nonce, and verified email. The normalized verified email must match an existing `ACTIVE` Admin database account. The database role determines access: `MAIN_ADMIN` retains its existing elevated sections, while `INVITED_ADMIN` gets its permitted Admin sections. Unknown roles and inactive accounts are denied. `SUPER_ADMIN_GOOGLE_EMAIL` does not restrict OAuth sign-in and cannot grant or elevate a role. Google sign-in never provisions or promotes an Admin. Session middleware reads the current account status and role from PostgreSQL on every request, so role changes take effect immediately. OAuth uses the existing hashed database session and HttpOnly cookie; Google access and ID tokens are not returned to the browser.

In Google Cloud Console, create an OAuth 2.0 Web application client, configure the consent screen, and add the exact callback URI. For local development, that URI is `http://localhost:4000/api/auth/google/callback`. For production, use the public HTTPS API origin, for example `https://api.example.com/api/auth/google/callback` (or `https://www.example.com/api/auth/google/callback` if `/api` is reverse-proxied through the website origin). The URI must exactly match `GOOGLE_REDIRECT_URI` in the backend environment and the Google client configuration.

Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` only in `server/.env` or the backend deployment's secret manager. `SUPER_ADMIN_GOOGLE_EMAIL` may remain configured for separate bootstrap/provisioning workflows, but OAuth authorization does not consult it. Never create `VITE_*` variables for the client secret. Run `npm run db:migrate:deploy` and `npm run db:generate` before starting the API to create the short-lived, single-use OAuth state store. Email recovery is not provided; password login remains available if OAuth is not configured or the Google account is unavailable.

## Cutover and cleanup

Keep a verified MongoDB backup. Do not delete or modify the source database as part of this migration. After the importer reconciles every required collection and login, CRM, job publishing, applications, content, settings, and analytics have been verified against PostgreSQL, remove `MONGO_SOURCE_URI` and `MONGO_SOURCE_DATABASE` from local/deployment environments, remove the temporary MongoDB importer and `mongodb` development dependency, then take a final backup before retiring MongoDB.
