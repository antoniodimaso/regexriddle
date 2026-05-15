# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regexriddle.spec.ts >> 8. displays the create challenge form with all required fields
- Location: e2e\regexriddle.spec.ts:109:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByLabel('Secret regex')
Expected: visible
Error: strict mode violation: getByLabel('Secret regex') resolved to 3 elements:
    1) <input value="" id="secretPattern" name="secretPattern" placeholder="^[0-9]+$" class="_control_14vx6_13"/> aka getByRole('textbox', { name: 'Secret regex This is the' })
    2) <input value="" placeholder="12345" id="positiveExample" name="positiveExample" class="_control_14vx6_13"/> aka getByRole('textbox', { name: 'Positive example Visible clue' })
    3) <input value="" placeholder="hello" id="negativeExample" name="negativeExample" class="_control_14vx6_13"/> aka getByRole('textbox', { name: 'Negative example Visible clue' })

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByLabel('Secret regex')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "REGEXRIDDLE home" [ref=e6] [cursor=pointer]:
        - /url: /
        - generic "REGEXRIDDLE" [ref=e7]: ">_ REGEXRIDDLE"
      - navigation "Main navigation" [ref=e8]:
        - link "[ HOME ]" [ref=e9] [cursor=pointer]:
          - /url: /
        - link "[ CHALLENGES ]" [ref=e10] [cursor=pointer]:
          - /url: /challenges
        - link "[ LEADERBOARD ]" [ref=e11] [cursor=pointer]:
          - /url: /leaderboard
        - link "[ HOW IT WORKS ]" [ref=e12] [cursor=pointer]:
          - /url: /how-it-works
      - generic [ref=e13]:
        - link "form_1778852604614_mfm5j6" [ref=e14] [cursor=pointer]:
          - /url: /profile
        - button "[ Logout ]" [ref=e15] [cursor=pointer]:
          - generic [ref=e16]: "["
          - text: Logout
          - generic [ref=e17]: "]"
  - main [ref=e18]:
    - generic [ref=e19]:
      - generic [ref=e20]:
        - text: +
        - generic [ref=e22]: "[ Create challenge ]"
        - generic [ref=e24]:
          - heading "Build a new hidden pattern." [level=1] [ref=e25]
          - paragraph [ref=e26]: Choose a hidden pattern and two clues that will be shown to players. Secret examples are additional tests that check whether their answers really solve your riddle.
        - text: +
      - generic [ref=e27]:
        - text: +
        - generic [ref=e29]: "[ Challenge details ]"
        - generic [ref=e31]:
          - generic [ref=e32]:
            - generic [ref=e33]:
              - generic [ref=e34]: Title
              - textbox "Title" [ref=e35]:
                - /placeholder: Only numbers
            - generic [ref=e36]:
              - generic [ref=e37]: Flags
              - textbox "Flags Optional. Use supported regex flags such as i when needed." [ref=e38]:
                - /placeholder: i
              - generic [ref=e39]: Optional. Use supported regex flags such as i when needed.
          - generic [ref=e40]:
            - generic [ref=e41]: Description
            - textbox "Description" [ref=e42]:
              - /placeholder: Give players a short clue without revealing the solution.
          - generic [ref=e43]:
            - generic [ref=e44]: Secret regex
            - textbox "Secret regex This is the answer pattern. Players will not see it." [ref=e45]:
              - /placeholder: ^[0-9]+$
            - generic [ref=e46]: This is the answer pattern. Players will not see it.
          - generic [ref=e47]:
            - generic [ref=e48]:
              - generic [ref=e49]: Positive example
              - textbox "Positive example Visible clue. This string should match the secret regex." [ref=e50]:
                - /placeholder: "12345"
              - generic [ref=e51]: Visible clue. This string should match the secret regex.
            - generic [ref=e52]:
              - generic [ref=e53]: Negative example
              - textbox "Negative example Visible clue. This string should not match the secret regex." [ref=e54]:
                - /placeholder: hello
              - generic [ref=e55]: Visible clue. This string should not match the secret regex.
          - generic [ref=e56]:
            - generic [ref=e57]:
              - generic [ref=e58]: Secret accepted examples
              - textbox "Secret accepted examples One per line. Maximum 10. A correct answer must accept these." [ref=e59]:
                - /placeholder: "123\n007\n9999"
              - generic [ref=e60]: One per line. Maximum 10. A correct answer must accept these.
            - generic [ref=e61]:
              - generic [ref=e62]: Secret rejected examples
              - textbox "Secret rejected examples One per line. Maximum 10. A correct answer must reject these." [ref=e63]:
                - /placeholder: "abc\n12a\nhello"
              - generic [ref=e64]: One per line. Maximum 10. A correct answer must reject these.
          - button "[ Create challenge ]" [ref=e66] [cursor=pointer]:
            - generic [ref=e67]: "["
            - text: Create challenge
            - generic [ref=e68]: "]"
        - text: +
  - contentinfo [ref=e69]:
    - generic [ref=e70]: © 2026 REGEXRIDDLE
    - generic [ref=e71]: A simple regex puzzle game.
    - generic [ref=e72]: v1.0.0
```

# Test source

```ts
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
> 114 |   await expect(page.getByLabel('Secret regex')).toBeVisible();
      |                                                 ^ Error: expect(locator).toBeVisible() failed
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
  150 |   await expect(page.getByText('Your profile')).toBeVisible();
  151 |   await expect(page.getByLabel('Username')).toHaveValue(user.username);
  152 |   await expect(page.getByText('Personal stats')).toBeVisible();
  153 |   await expect(page.getByText('Created challenges')).toBeVisible();
  154 | });
  155 | 
  156 | test('12. loads the leaderboard page for an authenticated user', async ({ page }) => {
  157 |   await registerUser(page, 'leaderboard');
  158 |   await page.goto('/leaderboard');
  159 | 
  160 |   await expect(page.getByText('Ranking table')).toBeVisible();
  161 | });
  162 | 
```