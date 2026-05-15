# Introduction
Full-stack web application **WEBTECH'S REGEXRIDDLE**.

The idea is simple: each challenge hides a regular expression.  
The creator gives one example that matches it and one example that does not. Other users have to uncover the rule and submit their own regex.

To avoid making the solution obvious each challenge also has hidden control strings. These strings are not shown to players and are used by the backend to check whether an attempted regex behaves like the original one.

## Project structure
- `backend/` contains the REST API, authentication, database logic and regex checking.
- `frontend/` contains the React single page application.
- The frontend project also includes the Playwright end-to-end tests.

## Setup
Detailed setup instructions are available in:

- `backend/README.md`
- `frontend/README.md`

The backend should be started before the frontend.