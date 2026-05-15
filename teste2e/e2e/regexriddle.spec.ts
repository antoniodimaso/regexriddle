import { expect, type Page, test } from '@playwright/test';

const password = 'Password123!';
const backendApiUrl = process.env.E2E_BACKEND_API_URL ?? 'http://localhost:3000/api';

function uniqueUser(prefix: string) {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    username: `${prefix}_${suffix}`.replace(/[^a-zA-Z0-9_]/g, '_'),
    email: `${prefix}.${suffix}@regexriddle.test`,
    password
  };
}

async function registerUser(page: Page, prefix = 'e2e') {
  const user = uniqueUser(prefix);

  await page.goto('/register');
  await page.getByLabel('Username').fill(user.username);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/challenges/);
  await expect(page.getByText(user.username)).toBeVisible();

  return user;
}

async function loginUser(page: Page, emailOrUsername: string, userPassword = password) {
  await page.goto('/login');
  await page.getByLabel('Email or username').fill(emailOrUsername);
  await page.getByLabel('Password').fill(userPassword);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/challenges/);
}

async function createChallenge(page: Page, title: string) {
  await page.goto('/create');
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Description').fill('E2E generated regex challenge');
  await page.locator('#secretPattern').fill('^cat$');
  await page.getByLabel('Positive example').fill('cat');
  await page.getByLabel('Negative example').fill('dog');
  await page.getByLabel('Secret accepted examples').fill('cat');
  await page.getByLabel('Secret rejected examples').fill('dog\ncatfish');
  await page.getByRole('button', { name: 'Create challenge' }).click();

  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  return page.url();
}

test('1. rendering home page', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Sharpen your skills/i })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: /\[ HOW IT WORKS \]/i })).toBeVisible();
});

test('2. explaining the game and supported regex flags', async ({ page }) => {
  await page.goto('/how-it-works');

  await expect(page.getByText('Regex rules')).toBeVisible();
  await expect(page.getByText('Flags are optional letters')).toBeVisible();
  await expect(page.getByText('case-insensitive matching')).toBeVisible();
});

test('3. blocking non-authenticated users from protected challenge areas and APIs', async ({ page, request }) => {
  const challengesResponse = await request.get(`${backendApiUrl}/challenges`);
  const leaderboardResponse = await request.get(`${backendApiUrl}/leaderboard`);

  expect(challengesResponse.status()).toBe(401);
  expect(leaderboardResponse.status()).toBe(401);

  await page.goto('/challenges');

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByLabel('Email or username')).toBeVisible();
});

test('4. registering and authenticating a new user + ensuring navigation freedom', async ({ page }) => {
  const user = await registerUser(page, 'register');

  await expect(page.getByText('[ CHALLENGES ]')).toBeVisible();
  await expect(page.getByText('[ LEADERBOARD ]')).toBeVisible();
  await expect(page.getByText(user.username)).toBeVisible();
});

test('5. rejecting duplicate or overlapping secret control strings', async ({ page }) => {
  await registerUser(page, 'duplicate_controls');

  await page.goto('/create');
  await page.getByLabel('Title').fill(`E2E Duplicate Controls ${Date.now()}`);
  await page.getByLabel('Description').fill('Challenge used to test control string validation');
  await page.locator('#secretPattern').fill('^cat$');
  await page.getByLabel('Positive example').fill('cat');
  await page.getByLabel('Negative example').fill('dog');
  await page.getByLabel('Secret accepted examples').fill('cat\ncat');
  await page.getByLabel('Secret rejected examples').fill('dog');

  await page.getByRole('button', { name: 'Create challenge' }).click();

  await expect(
    page.getByText('Secret control strings must be unique and cannot appear in both accepted and rejected examples.')
  ).toBeVisible();

  await expect(page).toHaveURL(/\/create/);
});

test('6. blocks anonymous access to the challenge creation page', async ({ page }) => {
  await page.goto('/create');

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByLabel('Email or username')).toBeVisible();
});

test('7. loads the challenge index after authentication', async ({ page }) => {
  await registerUser(page, 'index');

  await expect(page.getByText('Challenge index')).toBeVisible();
  await expect(page.getByRole('textbox', { name: /filter/i })).toBeVisible();
});

test('8. displays the create challenge form with all required fields', async ({ page }) => {
  await registerUser(page, 'form');
  await page.goto('/create');

  await expect(page.getByLabel('Title')).toBeVisible();
  await expect(page.locator('#secretPattern')).toBeVisible();
  await expect(page.getByLabel('Positive example')).toBeVisible();
  await expect(page.getByLabel('Negative example')).toBeVisible();
  await expect(page.getByLabel('Secret accepted examples')).toBeVisible();
  await expect(page.getByLabel('Secret rejected examples')).toBeVisible();
});

test('9. creates a regex challenge and opens its detail page', async ({ page }) => {
  await registerUser(page, 'creator');
  const title = `E2E Cat ${Date.now()}`;

  await createChallenge(page, title);

  await expect(page.getByText('Hidden answer')).toBeVisible();
  await expect(page.getByText('protected')).toBeVisible();
});

test('10. lets a different user solve a published challenge', async ({ page }) => {
  await registerUser(page, 'author');
  const title = `E2E Solve ${Date.now()}`;
  const challengeUrl = await createChallenge(page, title);

  await page.getByRole('button', { name: 'Logout' }).click();
  await registerUser(page, 'solver');
  await page.goto(challengeUrl);

  await page.getByLabel('Your regex').fill('^cat$');
  await page.getByRole('button', { name: 'Submit attempt' }).click();

  await expect(page.getByText('SOLVED')).toBeVisible();
});

test('11. shows personal profile statistics for an authenticated user', async ({ page }) => {
  const user = await registerUser(page, 'profile');
  await page.goto('/profile');

  await expect(page.getByText('Your profile')).toBeVisible();
  await expect(page.getByLabel('Username')).toHaveValue(user.username);
  await expect(page.getByText('Personal stats')).toBeVisible();
  await expect(page.getByText('Created challenges')).toBeVisible();
});

test('12. loads the leaderboard page for an authenticated user', async ({ page }) => {
  await registerUser(page, 'leaderboard');
  await page.goto('/leaderboard');

  await expect(page.getByText('Ranking table')).toBeVisible();
});
