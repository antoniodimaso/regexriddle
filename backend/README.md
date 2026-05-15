# Backend introduction
The backend handles authentication, users, challenges, attempts, leaderboard data, avatar upload, audit logging and regex validation. 
It is a single Express application, but the source code is divided by feature area so that the main parts of the game are easier to find and maintain.

# SETUP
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
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

The backend runs on http://localhost:3000
The API is available on http://localhost:3000/api
To check whether it's running or not, go to http://localhost:3000/api/health

# Useful scripts

```bash
npm run dev                               # start the backend server
npm run build                             # compile TypeScript
npm run start                             # run the compiled backend
npm run prisma:migrate                    # create/apply local Prisma migrations
npm run prisma:migrate:deploy             # apply existing migrations, used by E2E tests
npm run db:seed                           # recreate demo data
npm run prisma:studio                     # open Prisma Studio
```