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
