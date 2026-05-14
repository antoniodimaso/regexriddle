# REGEXRIDDLE Backend

REST API backend for **WEBTECH'S REGEXRIDDLE**.

## Stack

- TypeScript
- Node.js 22.x+
- Express 5
- Prisma
- SQLite
- bcrypt
- express-session with Prisma-backed persistent sessions
- helmet
- zod
- safe-regex2
- worker_threads
- multer
- automatic session secret key-ring rotation

## Architecture

The backend is a pragmatic modular monolith with a dedicated API Gateway / HTTP Composition Layer.
The internal business capabilities live under `src/modules`, while HTTP routing, REST DTOs and frontend-oriented query composition live under `src/api-gateway`.

```txt
src/
  api-gateway/
    http.routes.ts       REST routes mounted by Express
    controllers/         HTTP controllers and session handling
    composers/           DTO composition across module public APIs
    dto/                 REST response mappers consumed by the SPA

  modules/
    auth/                registration, login, logout and current-user lookup
    users/               profile update and local avatar upload
    challenges/          challenge creation and challenge-owned reads
    attempts/            attempt submission and attempt-owned reads
    leaderboard/         ranking and authenticated user statistics
    regex/               regex policy, worker-thread execution and evaluation
    audit/               audit persistence and event subscribers

  infrastructure/
    events/              in-process application event bus
    prisma/              Prisma client
    session/             Prisma-backed session store and session secret rotation
    storage/             local avatar file storage and binary signature validation

  shared/                common errors, HTTP helpers, logging and validation
  middlewares/           framework-level Express middleware
  config/                centralized limits/security settings
```

Modules do not expose controllers, routes or frontend DTOs. They expose explicit `*.public.ts` contracts. The API Gateway calls those contracts and composes REST responses, so modules do not need to know which frontend view consumes their data. For example, challenge list/detail responses are composed in `api-gateway/composers/challenge.composer.ts` by combining `challengesPublicApi` and `attemptsPublicApi`.

Cross-cutting consequences use the in-process event bus. Successful commands publish domain events such as `auth.logged_in`, `challenge.created` and `attempt.submitted`. The audit module subscribes to those domain events and persists audit rows. Failure/system paths publish `audit.log.requested` directly.

Immediate business dependencies remain synchronous through public module contracts when an operation cannot be eventually consistent, such as `attempts -> challenges` for hidden control strings or `challenges -> regex` for regex validation.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

The API runs on:

```txt
http://localhost:3000/api
```

Health check:

```bash
curl http://localhost:3000/api/health
```

## Demo users after seed

```txt
ada@regexriddle.dev / Password123!
linus@regexriddle.dev / Password123!
grace@regexriddle.dev / Password123!
```

## Main endpoints

### Auth

```txt
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
PATCH  /api/auth/me                     auth required
```

### Users

```txt
GET    /api/users/me/stats           auth required
PATCH  /api/users/me                 auth required
POST   /api/users/me/avatar          auth required
```

`PATCH /api/users/me` updates the username only. Avatar changes go through the dedicated multipart upload endpoint, and arbitrary external `avatarUrl` updates are intentionally not accepted by the profile schema. Email address changes are intentionally disabled in this version because a safe email-change flow should include email verification.

`POST /api/users/me/avatar` expects `multipart/form-data` with a file field named `avatar`.
The following are the allowed image types: jpeg, png, webp. Uploaded avatars are decoded, resized, re-encoded as local WebP files and, when a replacement succeeds, the previous local avatar file is deleted.

### Challenges

```txt
GET    /api/challenges                    auth required
POST   /api/challenges                    auth required
GET    /api/challenges/:id                auth required
POST   /api/challenges/:id/attempts       auth required
GET    /api/challenges/:id/attempts/me    auth required
```

### Leaderboard

```txt
GET    /api/leaderboard                   auth required
```

## Challenge creation payload

```json
{
  "title": "Lowercase slug",
  "description": "Accept lowercase URL slugs.",
  "secretPattern": "^[a-z]+(?:-[a-z]+)*$",
  "flags": "",
  "positiveExample": "regex-riddle",
  "negativeExample": "Regex_Riddle",
  "positiveControls": ["webtech", "full-stack-project"],
  "negativeControls": ["bad-", "two--hyphens"]
}
```

## Attempt payload

```json
{
  "proposedPattern": "^[a-z]+(-[a-z]+)*$",
  "flags": ""
}
```

## Standard error response

Errors use a response template:

```json
{
  "error": {
    "message": "Validation error",
    "code": "VALIDATION_ERROR",
    "details": {}
  }
}
```

The most common error codes are intentionally compact and stable:

```txt
VALIDATION_ERROR
AUTH_REQUIRED
INVALID_CREDENTIALS
RATE_LIMITED
RESOURCE_ALREADY_EXISTS
UPLOAD_ERROR
CHALLENGE_NOT_FOUND
CANNOT_SOLVE_OWN_CHALLENGE
CHALLENGE_ALREADY_SOLVED
REGEX_VALIDATION_ERROR
NOT_FOUND
API_ERROR
INTERNAL_SERVER_ERROR
```

`API_ERROR` remains the fallback for generic application errors, while the specific codes above are reserved for flows where the frontend needs to show a clear user-facing message.



## Session security

Sessions are not stored in Express' default `MemoryStore`. The backend persists them in the `Session` database table through a small Prisma-backed session store. Each row has an indexed `expiresAt` field, and expired sessions are removed periodically by a maintenance job. This means a normal backend restart does not automatically log out every user.

Cookie security flags are centralized in `app.ts`:

```txt
httpOnly: true
sameSite: lax
secure: true in production, false in local HTTP development
maxAge: 6 hours
```

The session expiry policy is fixed, not sliding: a login session lasts up to six hours from creation. This keeps the validity window predictable and makes key rotation easier to reason about.

### Automatic session secret rotation

Session cookie signing keys are stored in the `SessionSecretKey` database table as a persistent key ring. The backend keeps one `ACTIVE` key and can keep one or more `PREVIOUS` keys during their grace period.

- The `ACTIVE` key signs new session cookies.
- `PREVIOUS` keys validate cookies that were already issued before rotation.
- Expired previous keys are marked as `RETIRED`.
- A restart reloads the key ring from the database instead of generating a new key.

By default, the backend rotates the active key every 30 days. When rotation happens, the old key remains valid for at least the six-hour session max age plus an operational buffer. The default grace is 8 hours.

In a real production deployment, the same key-ring design should preferably be backed by a dedicated Secret Manager or Vault service instead of storing signing secrets directly in the application database. For this project, the database-backed implementation keeps the feature self-contained and demonstrable with the existing Prisma/SQLite stack.

The relevant environment variables are:

```txt
SESSION_SECRET_ROTATION_ENABLED=true
SESSION_SECRET_ROTATION_DAYS=30
SESSION_SECRET_ROTATION_CHECK_MINUTES=60
SESSION_SECRET_PREVIOUS_GRACE_HOURS=8
SESSION_SECRET_MIN_BYTES=32
SESSION_CLEANUP_INTERVAL_MINUTES=30
```

No static `SESSION_SECRET` fallback is used in production.

## Audit logging and server error logs

The backend persists security-relevant audit events in the `AuditLog` database table.
The audited actions include:

```txt
AUTH_REGISTER
AUTH_LOGIN
AUTH_LOGOUT
USER_PROFILE_UPDATE
USER_AVATAR_UPLOAD
CHALLENGE_CREATE
ATTEMPT_SUBMIT
SYSTEM_INTERNAL_ERROR
SESSION_SECRET_BOOTSTRAPPED
SESSION_SECRET_ROTATED
SESSION_SECRET_RETIRED
SESSION_CLEANUP
```

Audit records include request metadata such as request id, method, path, user id when available, user agent, hashed IP address, outcome and compact JSON metadata. Sensitive values such as passwords, session secrets, tokens and regex secret/control strings are not stored in audit metadata.

Unhandled server errors and API errors with status code `>= 500` are written as JSON Lines to:

```txt
backend/logs/error.log
```

The response for an unexpected `500` also returns a `requestId`, which can be used to correlate the client-side failure with the server-side error log and the audit row. The log directory can be changed with `LOG_DIRECTORY`.

## Regarding Security

The backend never exposes `secretPattern` or hidden `controlStrings` through public challenge endpoints.

Regex execution is protected by:

- syntax validation;
- allowed flags only: `i`, `m`, `u`;
- max pattern length;
- max input string length;
- `safe-regex2` static safety check;
- execution inside `worker_threads` with timeout.

Avatar uploads are stored under `uploads/avatars`, exposed through `/uploads/...`, and ignored by Git. The upload flow first applies a MIME allow-list at middleware level and then validates the real binary signature before writing the file to disk.

Rate limiting protects anonymous auth endpoints and authenticated high-impact endpoints such as attempt submission, challenge creation and avatar upload. Authenticated limits are keyed by user id when available, with IP fallback.

## Useful scripts

```bash
npm run dev              # development server
npm run build            # compile TypeScript
npm run start            # run compiled output
npm run prisma:studio    # inspect database
npm run db:seed          # reset demo data
```

## Environment variables

This project uses environment variables loaded from a local .env file.
A template is provided in .env.example.
Create your local .env file by copying the contents of the example.

Important optional variables:

```txt
LOG_DIRECTORY=logs
SESSION_SECRET_ROTATION_ENABLED=true
SESSION_SECRET_ROTATION_DAYS=30
SESSION_SECRET_ROTATION_CHECK_MINUTES=60
SESSION_SECRET_PREVIOUS_GRACE_HOURS=8
SESSION_SECRET_MIN_BYTES=32
SESSION_CLEANUP_INTERVAL_MINUTES=30
```
