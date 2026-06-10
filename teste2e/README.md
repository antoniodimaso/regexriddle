# E2E tests
Playwright End-to-End test suite for REGEXRIDDLE.

Each test run uses a temporary runtime environment, including a dedicated SQLite database, upload directory and log directory, separate from the normal development environment.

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

It is, however, prone to breaking and seems to fail at times when "npm run test:e2e" instead works without issue. Supposedly this is due to E2E flakyness.