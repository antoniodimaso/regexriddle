# E2E tests

This folder contains the Playwright End-to-End suite for REGEXRIDDLE.

The tests are intentionally kept outside `backend/` and `frontend/`: they use the application as a real system, through the browser and the public HTTP API, without importing backend services, repositories or Prisma clients directly.

## Isolated runtime

Every E2E run creates its own temporary runtime folder:

```txt
regexriddle/teste2e/.runtime/
  db/e2e.db
  uploads/avatars/
  logs/
```

This means the test suite does not touch the normal development resources:

```txt
backend/prisma/dev.db
backend/uploads/avatars/
backend/logs/
```

Before the suite starts, the runtime folder is recreated from scratch, migrations are applied to the E2E database, and the seed is loaded there. After the suite finishes, `.runtime/` is removed.

## Setup

Use Node.js 22.12.0 or newer.

Install backend, frontend and E2E dependencies before running the suite:

```bash
cd ../backend
npm install
cd ../frontend
npm install
cd ../teste2e
npm install
```

Install the Playwright browsers (if launching for the first time):

```bash
npm run install:browsers
```

Run tests:

```bash
npm run test:e2e
```

# NOTE
It is also possible to run tests with visible browser by using the following command:

```bash
npm run test:e2e:headed
```

It is however prone to breaking and seems to fail at times when "npm run test:e2e" instead works without issue.