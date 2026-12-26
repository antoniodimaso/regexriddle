# RegexRiddle

RegexRiddle is a web game where players reverse-engineer regular expressions. Each riddle shows one string that matches and one that doesn't. Submit a pattern and see how many hidden checks it passes before trying again.

[Browse riddles](#browse-riddles) · [Leaderboard](#leaderboard) · [Run locally](#run-locally)

![The Product code riddle showing a matching and a non-matching example, the regex submission form, and a partial result against hidden checks](docs/media/riddle-attempt.png)

## Browse riddles

Find a riddle by name or publish your own. When creating a riddle, you provide a secret regex, two public examples and a set of hidden strings to check players' submissions.

![The riddle catalog with a search field and cards showing matching and non-matching examples](docs/media/riddle-catalog.png)

## Leaderboard

See how players rank by riddles solved and open their public profiles to see their stats.

![The leaderboard showing player rankings, riddles solved and average attempts](docs/media/leaderboard.png)

## Run locally

Use Node.js 22.12.0 or newer. Start the backend before the frontend.

- [Backend setup](backend/README.md) for the Express REST API and its Prisma and SQLite database.
- [Frontend setup](frontend/README.md) for the React app.
- [End-to-end tests](teste2e/README.md) for the independent Playwright suite, which starts both services automatically.
