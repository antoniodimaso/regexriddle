# REGEXRIDDLE Frontend

React + TypeScript + Vite frontend for the Web Technologies REGEXRIDDLE project.

The frontend is a Single Page Application that talks to the Express backend only through REST API calls. It does not access the database directly and does not know the backend internal architecture.

## Stack

- React
- TypeScript
- Vite
- React Router
- CSS Modules
- Fetch API
- Playwright E2E tests

## Project structure

```txt
frontend/
  src/
    api/          API client and endpoint modules
    components/   reusable UI components
    context/      AuthContext and shared auth state
    hooks/        custom React hooks
    layouts/      application shell and page layout
    pages/        SPA route screens
    routes/       route guards
    styles/       global CSS variables and reset/base styles
    types/        TypeScript DTOs aligned with backend API responses
    utils/        small formatting/form helpers
```

## Environment variables

A template is provided in `.env.example`.

Create your local `.env` file:

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### macOS / Linux

```bash
cp .env.example .env
```

Default local value:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

The backend must allow `http://localhost:5173` as `FRONTEND_ORIGIN`.

## Install and run

From the `frontend/` directory:

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:5173
```

## Production build

```bash
npm run build
npm run preview
```

## End-to-End tests

The project includes automatic Playwright End-to-End tests under `frontend/e2e/`.
They cover public navigation, protected routes, registration/login, challenge creation, attempt submission, profile statistics and leaderboard rendering.

Before the first run, install Playwright browsers once:

```bash
npx playwright install
```

Then run from the `frontend/` directory:

```bash
npm run test:e2e
```

The Playwright config starts the backend and frontend dev servers automatically. The backend command applies Prisma migrations with `prisma migrate deploy`, seeds demo data, and then starts the API. The tests assume the default local ports: backend `3000`, frontend `5173`.

## API contract used by the frontend

The frontend expects the backend endpoints already defined for the project:

```txt
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
PATCH  /api/auth/me                     auth required

GET    /api/challenges                    auth required
POST   /api/challenges                    auth required
GET    /api/challenges/:id                auth required
POST   /api/challenges/:id/attempts       auth required
GET    /api/challenges/:id/attempts/me    auth required

GET    /api/leaderboard                   auth required
GET    /api/users/me/stats                auth required
PATCH  /api/users/me                      auth required
POST   /api/users/me/avatar               auth required
```

All normal data exchange uses JSON. Avatar upload uses `multipart/form-data`, then receives JSON back.

## Design direction

The UI uses a dark terminal-inspired ASCII visual language:

- black background
- white monospaced text
- ASCII-like borders and panels
- responsive Flex/Grid layouts
- green for matching/success states
- red for rejection/error states
- yellow for medium/warning states

The style is intentionally ASCII-inspired, not pure ASCII, to preserve usability and responsiveness.

## Notes for Git

Commit these files:

```txt
frontend/package.json
frontend/README.md
frontend/.env.example
frontend/index.html
frontend/tsconfig*.json
frontend/vite.config.ts
frontend/src/
frontend/e2e/
frontend/playwright.config.ts
```

Do not commit:

```txt
frontend/node_modules/
frontend/dist/
frontend/.env
```

## Profile editing

The profile screen allows username and avatar updates. The email field is displayed as account information but is read-only in this version, because changing an email address should require an explicit email-verification flow.
