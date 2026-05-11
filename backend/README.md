# REGEXRIDDLE Backend

REST API backend for **WEBTECH'S REGEXRIDDLE**.

## Stack

- TypeScript
- Node.js 22.x+
- Express 5
- Prisma
- SQLite
- bcrypt
- express-session
- helmet
- zod
- safe-regex2
- worker_threads
- multer

## Architecture

The backend is structured as a modular monolith organized in layers:

```txt
routes        HTTP endpoint declarations
controllers   HTTP request/response handling
services      application and domain logic
repositories  database access through Prisma
serializers   stable API response DTOs
validators    input validation with Zod
middlewares   auth, rate limit, upload and error handling
workers       isolated regex execution
config        centralized limits/security settings
```
The frontend only depends on the API contract.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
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
alice@example.com / Password123!
bob@example.com / Password123!
```

## Main endpoints

### Auth

```txt
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
PATCH  /api/auth/me
```

### Users

```txt
GET    /api/users/me/stats
PATCH  /api/users/me
POST   /api/users/me/avatar
```

`POST /api/users/me/avatar` expects `multipart/form-data` with a file field named `avatar`.
The following are the allowed image types: jpeg, png, webp, gif.

### Challenges

```txt
GET    /api/challenges
POST   /api/challenges
GET    /api/challenges/:id
POST   /api/challenges/:id/attempts
GET    /api/challenges/:id/attempts/me
```

### Leaderboard

```txt
GET    /api/leaderboard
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

The most common error codes are:

```txt
VALIDATION_ERROR
RESOURCE_ALREADY_EXISTS
UPLOAD_ERROR
API_ERROR
INTERNAL_SERVER_ERROR
```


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

Avatar uploads are stored under `uploads/avatars`, exposed through `/uploads/...`, and ignored by Git.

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

Additional optional variable:

```txt
LOG_DIRECTORY=logs
```
