# E2E tests introduction
Playwright End-to-End tests.
The tests open the React SPA in a browser and start the backend, then after seeding the database with demo entries it tests the workflow.

## SETUP
Install the E2E test dependencies from this folder:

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

To run the tests with the browser visible:

```bash
npm run test:e2e:headed
```

The Playwright configuration automatically starts the backend and frontend before executing the tests.
