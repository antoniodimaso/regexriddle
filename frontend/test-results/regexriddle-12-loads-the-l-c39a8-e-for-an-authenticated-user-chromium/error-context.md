# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regexriddle.spec.ts >> 12. loads the leaderboard page for an authenticated user
- Location: e2e\regexriddle.spec.ts:156:1

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/challenges/
Received string:  "http://localhost:5173/register"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    14 × unexpected value "http://localhost:5173/register"

```

```yaml
- banner:
  - link "REGEXRIDDLE home":
    - /url: /
    - text: ">_ REGEXRIDDLE"
  - navigation "Main navigation":
    - link "[ HOME ]":
      - /url: /
    - link "[ HOW IT WORKS ]":
      - /url: /how-it-works
  - link "[ LOG IN ]":
    - /url: /login
  - link "[ REGISTER ]":
    - /url: /register
- main:
  - text: + [ Register ] > Too many requests. Try again later. Username
  - textbox "Username": leaderboard_1778852618967_mf5sbz
  - text: Email
  - textbox "Email": leaderboard.1778852618967-mf5sbz@regexriddle.test
  - text: Password
  - textbox "Password": Password123!
  - button "[ Create account ]"
  - paragraph:
    - text: Already registered?
    - link "Login":
      - /url: /login
    - text: .
  - text: +
- contentinfo: © 2026 REGEXRIDDLE A simple regex puzzle game. v1.0.0
```

# Test source

```ts
  1   | import { expect, type Page, test } from '@playwright/test';
  2   | 
  3   | const password = 'Password123!';
  4   | const backendApiUrl = process.env.E2E_BACKEND_API_URL ?? 'http://localhost:3000/api';
  5   | 
  6   | function uniqueUser(prefix: string) {
  7   |   const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  8   |   return {
  9   |     username: `${prefix}_${suffix}`.replace(/[^a-zA-Z0-9_]/g, '_'),
  10  |     email: `${prefix}.${suffix}@regexriddle.test`,
  11  |     password
  12  |   };
  13  | }
  14  | 
  15  | async function registerUser(page: Page, prefix = 'e2e') {
  16  |   const user = uniqueUser(prefix);
  17  | 
  18  |   await page.goto('/register');
  19  |   await page.getByLabel('Username').fill(user.username);
  20  |   await page.getByLabel('Email').fill(user.email);
  21  |   await page.getByLabel('Password').fill(user.password);
  22  |   await page.getByRole('button', { name: 'Create account' }).click();
  23  | 
> 24  |   await expect(page).toHaveURL(/\/challenges/);
      |                      ^ Error: expect(page).toHaveURL(expected) failed
  25  |   await expect(page.getByText(user.username)).toBeVisible();
  26  | 
  27  |   return user;
  28  | }
  29  | 
  30  | async function loginUser(page: Page, emailOrUsername: string, userPassword = password) {
  31  |   await page.goto('/login');
  32  |   await page.getByLabel('Email or username').fill(emailOrUsername);
  33  |   await page.getByLabel('Password').fill(userPassword);
  34  |   await page.getByRole('button', { name: 'Login' }).click();
  35  |   await expect(page).toHaveURL(/\/challenges/);
  36  | }
  37  | 
  38  | async function createChallenge(page: Page, title: string) {
  39  |   await page.goto('/create');
  40  |   await page.getByLabel('Title').fill(title);
  41  |   await page.getByLabel('Description').fill('E2E generated regex challenge');
  42  |   await page.getByLabel('Secret regex').fill('^cat$');
  43  |   await page.getByLabel('Positive example').fill('cat');
  44  |   await page.getByLabel('Negative example').fill('dog');
  45  |   await page.getByLabel('Secret accepted examples').fill('cat');
  46  |   await page.getByLabel('Secret rejected examples').fill('dog\ncatfish');
  47  |   await page.getByRole('button', { name: 'Create challenge' }).click();
  48  | 
  49  |   await expect(page.getByRole('heading', { name: title })).toBeVisible();
  50  |   return page.url();
  51  | }
  52  | 
  53  | test('1. renders the public landing page', async ({ page }) => {
  54  |   await page.goto('/');
  55  | 
  56  |   await expect(page.getByRole('heading', { name: /Sharpen your skills/i })).toBeVisible();
  57  |   await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: /\[ HOW IT WORKS \]/i })).toBeVisible();
  58  | });
  59  | 
  60  | test('2. explains the game and supported regex flags', async ({ page }) => {
  61  |   await page.goto('/how-it-works');
  62  | 
  63  |   await expect(page.getByText('Regex rules')).toBeVisible();
  64  |   await expect(page.getByText('Flags are optional letters')).toBeVisible();
  65  |   await expect(page.getByText('case-insensitive matching')).toBeVisible();
  66  | });
  67  | 
  68  | test('3. blocks anonymous access to protected challenge areas and APIs', async ({ page, request }) => {
  69  |   const challengesResponse = await request.get(`${backendApiUrl}/challenges`);
  70  |   const leaderboardResponse = await request.get(`${backendApiUrl}/leaderboard`);
  71  | 
  72  |   expect(challengesResponse.status()).toBe(401);
  73  |   expect(leaderboardResponse.status()).toBe(401);
  74  | 
  75  |   await page.goto('/challenges');
  76  | 
  77  |   await expect(page).toHaveURL(/\/login/);
  78  |   await expect(page.getByLabel('Email or username')).toBeVisible();
  79  | });
  80  | 
  81  | test('4. registers a new user and shows authenticated navigation', async ({ page }) => {
  82  |   const user = await registerUser(page, 'register');
  83  | 
  84  |   await expect(page.getByText('[ CHALLENGES ]')).toBeVisible();
  85  |   await expect(page.getByText('[ LEADERBOARD ]')).toBeVisible();
  86  |   await expect(page.getByText(user.username)).toBeVisible();
  87  | });
  88  | 
  89  | test('5. logs in with a seeded demo user', async ({ page }) => {
  90  |   await loginUser(page, 'ada@regexriddle.dev');
  91  | 
  92  |   await expect(page.getByText('Challenge index')).toBeVisible();
  93  | });
  94  | 
  95  | test('6. blocks anonymous access to the challenge creation page', async ({ page }) => {
  96  |   await page.goto('/create');
  97  | 
  98  |   await expect(page).toHaveURL(/\/login/);
  99  |   await expect(page.getByLabel('Email or username')).toBeVisible();
  100 | });
  101 | 
  102 | test('7. loads the challenge index after authentication', async ({ page }) => {
  103 |   await registerUser(page, 'index');
  104 | 
  105 |   await expect(page.getByText('Challenge index')).toBeVisible();
  106 |   await expect(page.getByPlaceholder('search title or examples')).toBeVisible();
  107 | });
  108 | 
  109 | test('8. displays the create challenge form with all required fields', async ({ page }) => {
  110 |   await registerUser(page, 'form');
  111 |   await page.goto('/create');
  112 | 
  113 |   await expect(page.getByLabel('Title')).toBeVisible();
  114 |   await expect(page.getByLabel('Secret regex')).toBeVisible();
  115 |   await expect(page.getByLabel('Positive example')).toBeVisible();
  116 |   await expect(page.getByLabel('Negative example')).toBeVisible();
  117 |   await expect(page.getByLabel('Secret accepted examples')).toBeVisible();
  118 |   await expect(page.getByLabel('Secret rejected examples')).toBeVisible();
  119 | });
  120 | 
  121 | test('9. creates a regex challenge and opens its detail page', async ({ page }) => {
  122 |   await registerUser(page, 'creator');
  123 |   const title = `E2E Cat ${Date.now()}`;
  124 | 
```