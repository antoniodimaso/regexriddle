# RegexRiddle

RegexRiddle is a web game about guessing regular expressions from examples.

[Browse riddles](#browse-riddles) · [Solve a riddle](#solve-a-riddle) · [Leaderboard](#leaderboard) · [Run locally](#run-locally)

![The RegexRiddle home page with its ASCII logo, an introduction to the game and buttons to start or learn how to play](docs/media/home.png)

## Browse riddles

Choose a riddle from the catalog. Each card shows one string that matches the hidden pattern and one that doesn't.

![Three riddle cards with matching and non-matching examples](docs/media/catalog-cards.png)

## Solve a riddle

For Product code, `ABC-1234` matches and `AB-1234` doesn't. Submit a regex that explains both examples. The game checks it against hidden strings and reports the score for matching and non-matching cases.

![The solved Product code riddle showing the public examples, a perfect score against the hidden checks and the submitted regex in the attempt history](docs/media/solved-riddle.png)

You can publish your own riddles by supplying a secret regex, two public examples and hidden checks.

## Leaderboard

See how players rank by riddles solved and open their public profiles to see their stats.

![The top of the leaderboard showing player rankings, riddles solved and average attempts](docs/media/leaderboard-preview.png)

## Run locally

Use Node.js 22.12.0 or newer. Start the backend before the frontend.

- [Backend setup](backend/README.md) for the Express REST API and its Prisma and SQLite database.
- [Frontend setup](frontend/README.md) for the React app.
- [End-to-end tests](teste2e/README.md) for the independent Playwright suite, which starts both services automatically.
