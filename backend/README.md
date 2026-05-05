# REGEXRIDDLE Backend

REST API backend for **WEBTECH'S REGEXRIDDLE**.

## Stack

- TypeScript
- Node.js 22.x
- Express 5
- Prisma
- SQLite
- bcrypt
- express-session
- helmet
- zod
- safe-regex2
- worker_threads

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run db:seed
npm run dev
```

The API runs on:

```txt
http://localhost:3000/api
```

Health check:

```bash
curl http://localhost:3000/api/health
```

## Demo users after seed

```txt
alice@example.com / Password123!
bob@example.com / Password123!
```

## Main endpoints

### Auth

```txt
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
PATCH  /api/auth/me
```

### Users

```txt
GET    /api/users/me/stats
PATCH  /api/users/me
```

### Challenges

```txt
GET    /api/challenges
POST   /api/challenges
GET    /api/challenges/:id
POST   /api/challenges/:id/attempts
GET    /api/challenges/:id/attempts/me
```

### Leaderboard

```txt
GET    /api/leaderboard
```

## Challenge creation payload

```json
{
  "title": "Lowercase slug",
  "description": "Accept lowercase URL slugs.",
  "secretPattern": "^[a-z]+(?:-[a-z]+)*$",
  "flags": "",
  "positiveExample": "regex-riddle",
  "negativeExample": "Regex_Riddle",
  "positiveControls": ["webtech", "full-stack-project"],
  "negativeControls": ["bad-", "two--hyphens"]
}
```

## Attempt payload

```json
{
  "proposedPattern": "^[a-z]+(-[a-z]+)*$",
  "flags": ""
}
```

## Security notes

The backend never exposes `secretPattern` or hidden `controlStrings` through public challenge endpoints.

Regex execution is protected by:

- syntax validation;
- allowed flags only: `i`, `m`, `u`;
- max pattern length;
- max input string length;
- `safe-regex2` static safety check;
- execution inside `worker_threads` with timeout.

## Useful scripts

```bash
npm run dev              # development server
npm run build            # compile TypeScript
npm run start            # run compiled output
npm run prisma:studio    # inspect database
npm run db:seed          # reset demo data
```
