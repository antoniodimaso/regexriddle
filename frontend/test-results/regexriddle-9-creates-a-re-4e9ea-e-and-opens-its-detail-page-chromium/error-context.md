# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regexriddle.spec.ts >> 9. creates a regex challenge and opens its detail page
- Location: e2e\regexriddle.spec.ts:121:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'E2E Cat 1778853512027' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'E2E Cat 1778853512027' })

```

```yaml
- banner:
  - link "REGEXRIDDLE home":
    - /url: /
    - text: ">_ REGEXRIDDLE"
  - navigation "Main navigation":
    - link "[ HOME ]":
      - /url: /
    - link "[ CHALLENGES ]":
      - /url: /challenges
    - link "[ LEADERBOARD ]":
      - /url: /leaderboard
    - link "[ HOW IT WORKS ]":
      - /url: /how-it-works
  - link "creator_1778853510760_tqrcoc":
    - /url: /profile
  - button "[ Logout ]"
- main:
  - text: + [ Create challenge ]
  - heading "Build a new hidden pattern." [level=1]
  - paragraph: Choose a hidden pattern and two clues that will be shown to players. Secret examples are additional tests that check whether their answers really solve your riddle.
  - text: + + [ Challenge details ] > Regex evaluation timed out Title
  - textbox "Title":
    - /placeholder: Only numbers
    - text: E2E Cat 1778853512027
  - text: Flags
  - textbox "Flags Optional. Use supported regex flags such as i when needed.":
    - /placeholder: i
  - text: Optional. Use supported regex flags such as i when needed. Description
  - textbox "Description":
    - /placeholder: Give players a short clue without revealing the solution.
    - text: E2E generated regex challenge
  - text: Secret regex
  - textbox "Secret regex This is the answer pattern. Players will not see it.":
    - /placeholder: ^[0-9]+$
    - text: ^cat$
  - text: This is the answer pattern. Players will not see it. Positive example
  - textbox "Positive example Visible clue. This string should match the secret regex.":
    - /placeholder: "12345"
    - text: cat
  - text: Visible clue. This string should match the secret regex. Negative example
  - textbox "Negative example Visible clue. This string should not match the secret regex.":
    - /placeholder: hello
    - text: dog
  - text: Visible clue. This string should not match the secret regex. Secret accepted examples
  - textbox "Secret accepted examples One per line. Maximum 10. A correct answer must accept these.":
    - /placeholder: "123\n007\n9999"
    - text: cat
  - text: One per line. Maximum 10. A correct answer must accept these. Secret rejected examples
  - textbox "Secret rejected examples One per line. Maximum 10. A correct answer must reject these.":
    - /placeholder: "abc\n12a\nhello"
    - text: dog catfish
  - text: One per line. Maximum 10. A correct answer must reject these.
  - button "[ Create challenge ]"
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
  24  |   await expect(page).toHaveURL(/\/challenges/);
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
  42  |   await page.locator('#secretPattern').fill('^cat$');
  43  |   await page.getByLabel('Positive example').fill('cat');
  44  |   await page.getByLabel('Negative example').fill('dog');
  45  |   await page.getByLabel('Secret accepted examples').fill('cat');
  46  |   await page.getByLabel('Secret rejected examples').fill('dog\ncatfish');
  47  |   await page.getByRole('button', { name: 'Create challenge' }).click();
  48  | 
> 49  |   await expect(page.getByRole('heading', { name: title })).toBeVisible();
      |                                                            ^ Error: expect(locator).toBeVisible() failed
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
  106 |   await expect(page.getByRole('textbox', { name: /filter/i })).toBeVisible();
  107 | });
  108 | 
  109 | test('8. displays the create challenge form with all required fields', async ({ page }) => {
  110 |   await registerUser(page, 'form');
  111 |   await page.goto('/create');
  112 | 
  113 |   await expect(page.getByLabel('Title')).toBeVisible();
  114 |   await expect(page.locator('#secretPattern')).toBeVisible();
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
  125 |   await createChallenge(page, title);
  126 | 
  127 |   await expect(page.getByText('Hidden answer')).toBeVisible();
  128 |   await expect(page.getByText('protected')).toBeVisible();
  129 | });
  130 | 
  131 | test('10. lets a different user solve a published challenge', async ({ page }) => {
  132 |   await registerUser(page, 'author');
  133 |   const title = `E2E Solve ${Date.now()}`;
  134 |   const challengeUrl = await createChallenge(page, title);
  135 | 
  136 |   await page.getByRole('button', { name: 'Logout' }).click();
  137 |   await registerUser(page, 'solver');
  138 |   await page.goto(challengeUrl);
  139 | 
  140 |   await page.getByLabel('Your regex').fill('^cat$');
  141 |   await page.getByRole('button', { name: 'Submit attempt' }).click();
  142 | 
  143 |   await expect(page.getByText('SOLVED')).toBeVisible();
  144 | });
  145 | 
  146 | test('11. shows personal profile statistics for an authenticated user', async ({ page }) => {
  147 |   const user = await registerUser(page, 'profile');
  148 |   await page.goto('/profile');
  149 | 
```