import { expect, type Page, test } from "@playwright/test";

const password = "Password123!";
const backendApiUrl =
  process.env.E2E_BACKEND_API_URL ?? "http://localhost:3000/api";

const seedUsers = {
  ada: { username: "ada", email: "ada@regexriddle.dev", password },
  linus: { username: "linus", email: "linus@regexriddle.dev", password },
  grace: { username: "grace", email: "grace@regexriddle.dev", password },
  ken: { username: "ken", email: "ken@regexriddle.dev", password },
  margaret: { username: "margaret", email: "margaret@regexriddle.dev", password },
  alan: { username: "alan", email: "alan@regexriddle.dev", password },
} as const;

function uniqueUser(prefix: string) {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 12);
  const suffix = `${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  return {
    username: `${safePrefix}_${suffix}`,
    email: `${safePrefix}.${suffix}@regexriddle.test`,
    password,
  };
}

async function registerUser(page: Page, prefix = "e2e") {
  const user = uniqueUser(prefix);

  await page.goto("/register");
  await page.getByLabel(/^Username\b/i).fill(user.username);
  await page.getByLabel(/^Email\b/i).fill(user.email);
  await page.getByLabel(/^Password\b/i).fill(user.password);
  await page.getByRole("button", { name: /Create account/i }).click();

  await expect(page).toHaveURL(/\/challenges/);
  await expect(page.getByRole("link", { name: user.username })).toBeVisible();

  return user;
}

async function loginSeedUser(
  page: Page,
  user: keyof typeof seedUsers = "ada",
) {
  const credentials = seedUsers[user];

  await page.goto("/login");
  await page.getByLabel(/^Email or username\b/i).fill(credentials.email);
  await page.getByLabel(/^Password\b/i).fill(credentials.password);
  await page.getByRole("button", { name: /Login/i }).click();

  await expect(page).toHaveURL(/\/challenges/);
  await expect(
    page.getByRole("link", { name: credentials.username }),
  ).toBeVisible();

  return credentials;
}

async function fillChallengeForm(page: Page, title: string) {
  await page.locator("#title").fill(title);
  await page
    .locator("#description")
    .fill("E2E generated regex riddle");
  await page.locator("#secretPattern").fill("^cat$");
  await page.locator("#matchingExample").fill("cat");
  await page.locator("#nonMatchingExample").fill("dog");
  await page.locator("#positiveControls").fill("cat");
  await page.locator("#negativeControls").fill("dog\ncatfish");
}

async function createChallenge(page: Page, title: string) {
  await page.goto("/create");

  await fillChallengeForm(page, title);
  await page.getByRole("button", { name: /Create riddle/i }).click();

  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  return page.url();
}

test("1. renders the public landing page", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /Sharpen your skills by solving some riddles/i,
    }),
  ).toBeVisible();

  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: /\[ HOW IT WORKS \]/i }),
  ).toBeVisible();
});

test("2. explains the game and supported regex flags", async ({ page }) => {
  await page.goto("/how-it-works");

  await expect(page.getByText("Regex rules")).toBeVisible();
  await expect(page.getByText("Flags are optional letters")).toBeVisible();
  await expect(page.getByText("case-insensitive matching")).toBeVisible();
});

test("3. blocks non-authenticated users from protected challenge areas and APIs", async ({
  page,
  request,
}) => {
  const challengesResponse = await request.get(`${backendApiUrl}/challenges`);
  const leaderboardResponse = await request.get(`${backendApiUrl}/leaderboard`);

  expect(challengesResponse.status()).toBe(401);
  expect(leaderboardResponse.status()).toBe(401);

  await page.goto("/challenges");

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByLabel(/^Email or username\b/i)).toBeVisible();
});

test("4. registers and authenticates a new user with full navigation", async ({
  page,
}) => {
  const user = await registerUser(page, "register");

  await expect(
    page.getByRole("link", { name: /\[ CHALLENGES \]/i }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: /\[ LEADERBOARD \]/i }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: user.username })).toBeVisible();
});

test("5. rejects duplicate or overlapping hidden control strings", async ({
  page,
}) => {
  await loginSeedUser(page, "ada");

  await page.goto("/create");

  await page
    .locator("#title")
    .fill(`E2E Duplicate Controls ${Date.now()}`);
  await page
    .locator("#description")
    .fill("Challenge used to test control string validation");
  await page.locator("#secretPattern").fill("^cat$");
  await page.locator("#matchingExample").fill("cat");
  await page.locator("#nonMatchingExample").fill("dog");
  await page.locator("#positiveControls").fill("cat\ncat");
  await page.locator("#negativeControls").fill("dog");

  await page.getByRole("button", { name: /Create riddle/i }).click();

  await expect(
    page.getByText(
      /hidden matching strings must be unique|control strings must be unique/i,
    ),
  ).toBeVisible();

  await expect(page).toHaveURL(/\/create/);
});

test("6. blocks anonymous access to the challenge creation page", async ({
  page,
}) => {
  await page.goto("/create");

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByLabel(/^Email or username\b/i)).toBeVisible();
});

test("7. loads the riddle list after authentication", async ({ page }) => {
  await loginSeedUser(page, "linus");

  await expect(page.getByText("Riddle list")).toBeVisible();
  await expect(page.getByRole("textbox", { name: /^Filter\b/i })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Create riddle/i }),
  ).toBeVisible();
});

test("8. displays the create riddle form with all required fields", async ({
  page,
}) => {
  await loginSeedUser(page, "grace");
  await page.goto("/create");

  await expect(page.locator("#title")).toBeVisible();
  await expect(page.locator("#description")).toBeVisible();
  await expect(page.locator("#secretPattern")).toBeVisible();
  await expect(page.locator("#matchingExample")).toBeVisible();
  await expect(page.locator("#nonMatchingExample")).toBeVisible();
  await expect(page.locator("#positiveControls")).toBeVisible();
  await expect(page.locator("#negativeControls")).toBeVisible();
});

test("9. creates a regex riddle and opens its detail page", async ({
  page,
}) => {
  await loginSeedUser(page, "ken");

  const title = `E2E Cat ${Date.now()}`;

  await createChallenge(page, title);

  await expect(page.getByText("Secret regex", { exact: true })).toBeVisible();
  await expect(page.getByText("hidden", { exact: true })).toBeVisible();
  await expect(page.getByText("You cannot solve your own riddle.")).toBeVisible();
});

test("10. lets a different user solve a published riddle", async ({ page }) => {
  await loginSeedUser(page, "margaret");

  const title = `E2E Solve ${Date.now()}`;
  const challengeUrl = await createChallenge(page, title);

  await page.getByRole("button", { name: /Logout/i }).click();

  await loginSeedUser(page, "alan");
  await page.goto(challengeUrl);

  await page.locator("#proposedPattern").fill("^cat$");
  await page.getByRole("button", { name: /Submit attempt/i }).click();

  await expect(page.getByText("SOLVED", { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText("You already solved this riddle."),
  ).toBeVisible();
});

test("11. shows personal profile statistics for an authenticated user", async ({
  page,
}) => {
  const user = await loginSeedUser(page, "ada");

  await page.goto("/profile");

  await expect(page.getByText("Your profile")).toBeVisible();
  await expect(page.locator("#username")).toHaveValue(user.username);
  await expect(page.getByText("Personal stats")).toBeVisible();
  await expect(page.getByText("Created challenges")).toBeVisible();
});

test("12. loads the leaderboard page for an authenticated user", async ({
  page,
}) => {
  await loginSeedUser(page, "linus");

  await page.goto("/leaderboard");

  await expect(page.getByText("[ Leaderboard ]", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/No solved riddles yet|REGEXRIDDLE leaderboard/i),
  ).toBeVisible();
});

test("13. shows remaining attempts and stops a player after five failed attempts", async ({
  page,
}) => {
  await registerUser(page, "limit_author");
  const title = `E2E Attempt Limit ${Date.now()}`;
  const challengeUrl = await createChallenge(page, title);

  await page.getByRole("button", { name: /Logout/i }).click();

  await registerUser(page, "limit_player");
  await page.goto(challengeUrl);

  await expect(page.getByText("Attempts remaining: 5 / 5")).toBeVisible();

  for (let index = 4; index >= 0; index -= 1) {
    await page.locator("#proposedPattern").fill("^dog$");
    await page.getByRole("button", { name: /Submit attempt/i }).click();
    await expect(page.getByText(`Attempts remaining: ${index} / 5`)).toBeVisible();
  }

  await expect(page.getByText("Game over! You have run out of attempts.")).toBeVisible();
});

test("14. keeps the daily creation quota even after deleting a riddle", async ({
  page,
}) => {
  await registerUser(page, "daily_limit");

  const firstUrl = await createChallenge(page, `E2E Daily First ${Date.now()}`);
  await page.goto("/create");
  await createChallenge(page, `E2E Daily Second ${Date.now()}`);

  await page.goto(firstUrl);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: /Delete riddle/i }).click();
  await expect(page).toHaveURL(/\/challenges$/);

  await page.goto("/create");
  await fillChallengeForm(page, `E2E Daily Third ${Date.now()}`);
  await page.getByRole("button", { name: /Create riddle/i }).click();

  await expect(
    page.getByText(/You can create up to 2 riddles per day/i),
  ).toBeVisible();
});

test("15. lets the author delete a riddle and hides the deleted detail page", async ({
  page,
}) => {
  await registerUser(page, "delete_author");
  const title = `E2E Delete ${Date.now()}`;
  const challengeUrl = await createChallenge(page, title);

  await expect(page.getByText("You cannot solve your own riddle.")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: /Delete riddle/i }).click();
  await expect(page).toHaveURL(/\/challenges$/);

  await page.goto(challengeUrl);
  await expect(page.getByText("Challenge not found.")).toBeVisible();
});
