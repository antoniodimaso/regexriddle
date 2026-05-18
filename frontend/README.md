# Frontend introduction
The frontend is the Single Page Application (uses React).
It handles the pages, forms, navigation and calls to the backend API.

# SETUP
Use Node.js 22.12.0 or newer.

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
```

# End-to-End tests

The End-to-End tests are not stored inside the frontend package anymore. They are available in `../teste2e/`, with their own README and package configuration. The test spec itself is in `../teste2e/e2e/`.
