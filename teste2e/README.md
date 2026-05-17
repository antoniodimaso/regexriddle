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

Install the E2E dependencies from this folder:

```bash
npm install
```

Install the Playwright browsers the first time you run the suite:

```bash
npm run install:browsers
```

Run the tests:

```bash
npm run test:e2e
```

Run the tests with the browser visible:

```bash
npm run test:e2e:headed
```
