# Introduction
Full-stack web application REGEXRIDDLE.

The idea is simple: each challenge hides a regular expression.  
The creator gives one example that matches it and one example that does not. Other users have to uncover the rule and submit their own regex.

To avoid making the solution obvious each challenge also has hidden control strings. These strings are not shown to players and are used by the backend to check whether an attempted regex behaves like the original one.

## Project structure
- `backend/` contains the REST API, authentication, database logic and regex checking.
- `frontend/` contains the React single page application.
- `teste2e/` contains the independent Playwright End-to-End test package. The actual specs are inside `teste2e/e2e/`. The E2E runner uses its own temporary SQLite database, upload directory and log directory under `teste2e/.runtime/`, then removes them after the run.

## Setup
Use Node.js 22.12.0 or newer. Detailed setup instructions are available in:

- `backend/README.md`
- `frontend/README.md`
- `teste2e/README.md`

The backend should be started before the frontend. The E2E test package can start both services automatically when the tests run.