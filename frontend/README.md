# Frontend introduction
The frontend is the Single Page Application (uses React).
It handles the pages, forms, navigation and calls to the backend API.

# SETUP
It is recommended to run the backend before running the frontend.

Create the environment file first (Windows users):

```powershell
Copy-Item .env.example .env
```

or, for linux/mac users:

```bash
cp .env.example .env
```

Then proceed with the following setup (Windows/linux/mac users):

```bash
npm install
npm run dev
```

The frontend runs on http://localhost:5173

# Useful scripts

```bash
npm run dev                               # start the frontend development server
npm run build                             # compile TypeScript and create the production build
npm run preview                           # preview the production build locally
npm run typecheck                         # run TypeScript checks
npm run test:e2e                          # run Playwright End-to-End tests
npm run test:e2e:headed                   # run Playwright tests with the browser visible
```

# End-to-End tests

Before running the E2E tests for the first time install the Playwright browsers:

```bash
npx playwright install
```

Then run:

```bash
npm run test:e2e
```
