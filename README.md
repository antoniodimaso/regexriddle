# REGEXRIDDLE

Full-stack web application for the **WEBTECH'S REGEXRIDDLE** project.

REGEXRIDDLE is a logic/text puzzle platform where authenticated users create challenges based on hidden regular expressions and other users try to infer equivalent regexes from visible examples. The backend keeps the secret regex and hidden control strings private and validates attempts server-side.

## Stack

### Backend

- Node.js 22.x
- TypeScript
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
- sharp

### Frontend

- React
- TypeScript
- Vite
- React Router
- CSS Modules
- Fetch API

## Project structure

```txt
regexriddle/
  backend/    Express REST API with API Gateway, modular-monolith modules and Prisma schema
  frontend/   React/Vite Single Page Application
```

## Requirements

- Node.js 22.x or newer
- npm

## Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

The backend runs at:

```txt
http://localhost:3000/api
```

Health check:

```bash
curl http://localhost:3000/api/health
```

## Frontend setup

Open a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at:

```txt
http://localhost:5173
```

The default frontend environment points to:

```txt
VITE_API_BASE_URL=http://localhost:3000/api
```

## Demo users

After running the backend seed script:

```txt
ada@regexriddle.dev / Password123!
linus@regexriddle.dev / Password123!
grace@regexriddle.dev / Password123!
```

## Useful commands

Backend:

```bash
npm run build
npm run start
npm run prisma:studio
npm run db:seed
```

Frontend:

```bash
npm run build
npm run preview
npm run test:e2e
```

## Delivery notes

The archive is designed to include source files and dependency descriptors only. It must not include generated dependencies or local runtime artifacts such as `node_modules/`, `dist/`, `.env`, log files, uploaded avatars or local SQLite databases.

## Security notes

- Passwords are hashed with bcrypt.
- Sessions are persisted in the database instead of Express MemoryStore.
- Session signing keys are managed through a database-backed key ring with rotation.
- Regex execution is validated, statically checked, length-limited and executed inside worker threads with timeout protection.
- Secret regexes and hidden control strings are never exposed by challenge endpoints; challenge browsing, challenge details and leaderboard APIs require an authenticated session, matching the protected SPA routes.
- Audit events are persisted in the database. Server errors are written as JSON Lines logs with request identifiers.
- Email changes are intentionally disabled until an email-verification flow is added.
- Profile updates no longer accept arbitrary external avatar URLs; avatars are updated through validated local uploads. Uploaded avatars are signature-checked, decoded, resized and re-encoded server-side as WebP before being stored. Replacement uploads delete the previous local avatar file, and the frontend renders only local `/uploads/avatars/...` assets instead of arbitrary external or `data:` URLs.
- The backend uses an API Gateway / HTTP Composition Layer for REST DTOs, public module contracts for synchronous collaboration, command results for domain-generated application events, and event-based side effects for audit/event consequences.
- The frontend includes 12 Playwright End-to-End tests under `frontend/e2e/`.
