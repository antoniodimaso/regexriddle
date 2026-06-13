import {
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  test,
} from "@playwright/test";

test.describe.configure({ mode: "serial" });

const frontendUrl = process.env.E2E_FRONTEND_URL ?? "http://localhost:5173";
const backendApiUrl =
  process.env.E2E_BACKEND_API_URL ?? "http://localhost:3000/api";

const password = "Password123";

const seedUsers = {
  tedHatty: {
    username: "TedHatty",
    email: "tedhatty@regexriddle.com",
    password,
  },
  kiferX: {
    username: "kiferX",
    email: "kiferx@regexriddle.com",
    password,
  },
  wedgeridoo: {
    username: "Wedgeridoo",
    email: "wedgeridoo@regexriddle.com",
    password,
  },
  alessio: {
    username: "Alessio",
    email: "alessio@regexriddle.com",
    password,
  },
  francescoGolino: {
    username: "FrancescoGolino",
    email: "francescogolino@regexriddle.com",
    password,
  },
  garbu: {
    username: "Garbu",
    email: "garbu@regexriddle.com",
    password,
  },
  mortadello: {
    username: "Mortadello",
    email: "mortadello@regexriddle.com",
    password,
  },
  alexandrix: {
    username: "Alexandrix",
    email: "alexandrix@regexriddle.com",
    password,
  },
  denom: {
    username: "Denom",
    email: "denom@regexriddle.com",
    password,
  },
} as const;

const testUsers = {
  primary: {
    username: "tiziocaio",
    email: "tiziocaio@regexriddle.test",
    password,
  },
  dailyLimit: {
    username: "dailytester",
    email: "dailytester@regexriddle.test",
    password,
  },
} as const;

const testProfile = {
  updatedUsername: "profiletester",
  avatarFileName: "test-avatar.png",
  avatarMimeType: "image/png",
};

const testTitles = {
  creationFlow: "Riddle from E2E test",
  invalidPublicExamples: "Invalid public examples test",
  duplicateControls: "Duplicate hidden controls test",
  overlappingControls: "Overlapping hidden controls test",
  dailyLimitFirst: "Daily limit first riddle",
  dailyLimitSecond: "Daily limit second riddle",
  dailyLimitThird: "Daily limit third riddle",
  deleteCascade: "Cascade deletion test riddle",
  ownRiddle: "Own riddle protection test",
  solvedPersistence: "Solved persistence test riddle",
  attemptLimit: "Attempt limit test riddle",
  xssEscaping: "XSS escaping test riddle",
  unsafeRegex: "Unsafe regex rejection test",
};

type SeedUserKey = keyof typeof seedUsers;

type TestUser = {
  username: string;
  email: string;
  password: string;
};

type SavedStorageState = Awaited<ReturnType<BrowserContext["storageState"]>>;

type ChallengeFormData = {
  title: string;
  description: string;
  secretPattern: string;
  flags: string;
  matchingExample: string;
  nonMatchingExample: string;
  positiveControls: string;
  negativeControls: string;
};

type CreatedChallenge = {
  id: string;
  title: string;
  url: string;
};

let primaryUser: TestUser | null = null;
let primaryStorageState: SavedStorageState | null = null;

const seedStorageStates = new Map<SeedUserKey, SavedStorageState>();

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitMultiline(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function buildChallengeData(
  title: string,
  overrides: Partial<ChallengeFormData> = {},
): ChallengeFormData {
  return {
    title,
    description: "A small test riddle about the word cat.",
    secretPattern: "^cat$",
    flags: "",
    matchingExample: "cat",
    nonMatchingExample: "dog",
    positiveControls: "cat",
    negativeControls: "dog\ncatfish",
    ...overrides,
  };
}

function toCreateChallengePayload(input: ChallengeFormData) {
  return {
    title: input.title,
    description: input.description,
    secretPattern: input.secretPattern,
    flags: input.flags,
    positiveExample: input.matchingExample,
    negativeExample: input.nonMatchingExample,
    positiveControls: splitMultiline(input.positiveControls),
    negativeControls: splitMultiline(input.negativeControls),
  };
}

function getChallengeIdFromUrl(url: string) {
  const pathnameParts = new URL(url).pathname.split("/").filter(Boolean);
  const challengeId = pathnameParts.at(-1);

  if (!challengeId) {
    throw new Error(`Could not extract challenge id from URL: ${url}`);
  }

  return challengeId;
}

async function getCsrfToken(page: Page) {
  const response = await page.request.get(`${backendApiUrl}/auth/csrf`);
  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as { csrfToken: string };
  return body.csrfToken;
}

async function postBackend(page: Page, path: string, data: unknown) {
  const csrfToken = await getCsrfToken(page);

  return page.request.post(`${backendApiUrl}${path}`, {
    data,
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });
}

async function expectNavbarProfileLink(page: Page, username: string) {
  const navbarProfileLink = page
    .getByRole("banner")
    .getByRole("link", { name: username });

  await expect(navbarProfileLink).toBeVisible();
  await expect(navbarProfileLink).toHaveAttribute("href", "/profile");
}

async function registerUser(page: Page, user: TestUser) {
  await page.goto("/register");
  await page.getByLabel(/^Username\b/i).fill(user.username);
  await page.getByLabel(/^Email\b/i).fill(user.email);
  await page.getByLabel(/^Password\b/i).fill(user.password);
  await page.getByRole("button", { name: /Create account/i }).click();

  await expect(page).toHaveURL(/\/challenges$/);
  await expectNavbarProfileLink(page, user.username);

  return user;
}

async function loginUser(page: Page, user: TestUser) {
  await page.goto("/login");
  await page.getByLabel(/^Email or username\b/i).fill(user.email);
  await page.getByLabel(/^Password\b/i).fill(user.password);
  await page.getByRole("button", { name: /Login/i }).click();

  await expect(page).toHaveURL(/\/challenges$/);
  await expectNavbarProfileLink(page, user.username);
}

async function loginSeedUser(page: Page, userKey: SeedUserKey) {
  const user = seedUsers[userKey];

  await page.goto("/login");
  await page.getByLabel(/^Email or username\b/i).fill(user.email);
  await page.getByLabel(/^Password\b/i).fill(user.password);
  await page.getByRole("button", { name: /Login/i }).click();

  await expect(page).toHaveURL(/\/challenges$/);
  await expectNavbarProfileLink(page, user.username);

  return user;
}

async function ensurePrimarySession(browser: Browser) {
  if (primaryUser && primaryStorageState) {
    return {
      user: primaryUser,
      storageState: primaryStorageState,
    };
  }

  const context = await browser.newContext({ baseURL: frontendUrl });
  const page = await context.newPage();

  try {
    primaryUser = await registerUser(page, testUsers.primary);
    primaryStorageState = await page.context().storageState();

    return {
      user: primaryUser,
      storageState: primaryStorageState,
    };
  } finally {
    await context.close();
  }
}

async function ensureSeedSession(browser: Browser, userKey: SeedUserKey) {
  const existingStorageState = seedStorageStates.get(userKey);

  if (existingStorageState) {
    return {
      user: seedUsers[userKey],
      storageState: existingStorageState,
    };
  }

  const context = await browser.newContext({ baseURL: frontendUrl });
  const page = await context.newPage();

  try {
    const user = await loginSeedUser(page, userKey);
    const storageState = await page.context().storageState();

    seedStorageStates.set(userKey, storageState);

    return {
      user,
      storageState,
    };
  } finally {
    await context.close();
  }
}

async function openPageFromStorage(
  browser: Browser,
  storageState: SavedStorageState,
) {
  const context = await browser.newContext({
    baseURL: frontendUrl,
    storageState,
  });

  const page = await context.newPage();

  return {
    context,
    page,
  };
}

async function openPrimaryPage(browser: Browser) {
  const session = await ensurePrimarySession(browser);
  const { context, page } = await openPageFromStorage(
    browser,
    session.storageState,
  );

  return {
    context,
    page,
    user: session.user,
  };
}

async function openSeedPage(browser: Browser, userKey: SeedUserKey) {
  const session = await ensureSeedSession(browser, userKey);
  const { context, page } = await openPageFromStorage(
    browser,
    session.storageState,
  );

  return {
    context,
    page,
    user: session.user,
  };
}

async function assertProtectedAreasDenied(page: Page) {
  const protectedPaths = ["/challenges", "/create", "/profile", "/leaderboard"];

  for (const path of protectedPaths) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel(/^Email or username\b/i)).toBeVisible();
  }
}

async function assertProtectedAreasAllowed(page: Page) {
  await page.goto("/challenges");
  await expect(page.getByText("Riddle list")).toBeVisible();

  await page.goto("/create");
  await expect(page.getByText("Create a new riddle")).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByText("[ Your profile ]")).toBeVisible();

  await page.goto("/leaderboard");
  await expect(page.getByText("[ Leaderboard ]")).toBeVisible();
}

async function fillChallengeForm(page: Page, input: ChallengeFormData) {
  await page.getByTestId("challenge-title").fill(input.title);
  await page.getByTestId("challenge-flags").fill(input.flags);
  await page.getByTestId("challenge-description").fill(input.description);
  await page.getByTestId("challenge-secret-pattern").fill(input.secretPattern);
  await page.getByTestId("challenge-positive-example").fill(input.matchingExample);
  await page.getByTestId("challenge-negative-example").fill(input.nonMatchingExample);
  await page.getByTestId("challenge-positive-controls").fill(input.positiveControls);
  await page.getByTestId("challenge-negative-controls").fill(input.negativeControls);
}

async function createChallenge(
  page: Page,
  input: ChallengeFormData,
): Promise<CreatedChallenge> {
  await page.goto("/create");
  await fillChallengeForm(page, input);
  await page.getByTestId("create-riddle-submit").click();

  await expect(page).toHaveURL(/\/challenges\/[^/]+$/);
  await expect(page.getByRole("heading", { name: input.title })).toBeVisible();

  const url = page.url();

  return {
    id: getChallengeIdFromUrl(url),
    title: input.title,
    url,
  };
}

async function assertChallengeIsNotInList(page: Page, title: string) {
  const response = await page.request.get(`${backendApiUrl}/challenges?q=${encodeURIComponent(title)}`);
  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as {
    challenges: Array<{ title: string }>;
  };

  expect(body.challenges.some((challenge) => challenge.title === title)).toBe(
    false,
  );
}

async function assertChallengeIsInList(page: Page, title: string) {
  await page.goto("/challenges");
  await page.getByTestId("challenge-filter").fill(title);

  const card = page.getByTestId("challenge-card").filter({ hasText: title });
  await expect(card).toBeVisible();

  return card;
}

test("1. Authentication full cycle: register -> logout -> deny protected access -> login -> allow protected access", async ({
  page,
}) => {
  primaryUser = await registerUser(page, testUsers.primary);

  await expect(
    page.getByRole("link", { name: /\[ CHALLENGES \]/i }),
  ).toBeVisible();

  await page.getByRole("button", { name: /Logout/i }).click();
  await expect(page).toHaveURL("/login");

  await assertProtectedAreasDenied(page);

  await loginUser(page, primaryUser);
  await assertProtectedAreasAllowed(page);

  primaryStorageState = await page.context().storageState();
});

test("2. Creation flow: create a valid riddle -> open detail -> find it in the challenge list", async ({
  browser,
}) => {
  const { context, page } = await openPrimaryPage(browser);

  try {
    const challengeData = buildChallengeData(testTitles.creationFlow);
    const createdChallenge = await createChallenge(page, challengeData);

    await expect(page.getByText("POSITIVE EXAMPLE", { exact: true })).toBeVisible();
    await expect(page.getByText("NEGATIVE EXAMPLE", { exact: true })).toBeVisible();
    await expect(page.getByText(challengeData.matchingExample, { exact: true })).toBeVisible();
    await expect(page.getByText(challengeData.nonMatchingExample, { exact: true })).toBeVisible();
    await expect(page.getByText(challengeData.secretPattern, { exact: true })).toHaveCount(0);

    const card = await assertChallengeIsInList(page, testTitles.creationFlow);
    await card.getByRole("link", { name: /\[ Open \]/i }).click();

    await expect(page).toHaveURL(
      new RegExp(`/challenges/${escapeRegExp(createdChallenge.id)}$`),
    );
    await expect(
      page.getByRole("heading", { name: testTitles.creationFlow }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("3. Creation validation: ensure visible examples are compatible with the secret regex", async ({
  browser,
}) => {
  const { context, page } = await openPrimaryPage(browser);

  try {
    await page.goto("/create");
    await fillChallengeForm(
      page,
      buildChallengeData(testTitles.invalidPublicExamples, {
        secretPattern: "^cat$",
        matchingExample: "dog",
        nonMatchingExample: "fish",
        positiveControls: "cat",
        negativeControls: "dog\nfish",
      }),
    );

    await page.getByTestId("create-riddle-submit").click();

    await expect(
      page.getByText(/Positive example must match the secret regex/i),
    ).toBeVisible();

    await expect(page).toHaveURL(/\/create$/);
    await assertChallengeIsNotInList(page, testTitles.invalidPublicExamples);
  } finally {
    await context.close();
  }
});

test("4. Hidden controls validation: prevent duplicate or overlapping control strings", async ({
  browser,
}) => {
  const { context, page } = await openPrimaryPage(browser);

  try {
    const duplicateChallenge = buildChallengeData(testTitles.duplicateControls, {
      positiveControls: "cat\ncat",
      negativeControls: "dog",
    });

    await page.goto("/create");
    await fillChallengeForm(page, duplicateChallenge);
    await page.getByTestId("create-riddle-submit").click();

    await expect(
      page.getByText(/Hidden matching strings must be unique/i),
    ).toBeVisible();

    const backendDuplicateResponse = await postBackend(
      page,
      "/challenges",
      toCreateChallengePayload(duplicateChallenge),
    );

    expect(backendDuplicateResponse.status()).toBe(400);
    await assertChallengeIsNotInList(page, testTitles.duplicateControls);

    const overlappingChallenge = buildChallengeData(
      testTitles.overlappingControls,
      {
        positiveControls: "cat",
        negativeControls: "cat",
      },
    );

    const backendOverlapResponse = await postBackend(
      page,
      "/challenges",
      toCreateChallengePayload(overlappingChallenge),
    );

    expect(backendOverlapResponse.status()).toBe(400);
    await assertChallengeIsNotInList(page, testTitles.overlappingControls);
  } finally {
    await context.close();
  }
});

test("5. Daily creation limit: max 2 riddles can be created by one user in a single day", async ({
  page,
}) => {
  await registerUser(page, testUsers.dailyLimit);

  await createChallenge(page, buildChallengeData(testTitles.dailyLimitFirst));

  await createChallenge(page, buildChallengeData(testTitles.dailyLimitSecond));

  await page.goto("/create");
  await fillChallengeForm(page, buildChallengeData(testTitles.dailyLimitThird));
  await page.getByTestId("create-riddle-submit").click();

  await expect(
    page.getByText(/You can create up to 2 riddles per day/i),
  ).toBeVisible();

  await expect(page).toHaveURL(/\/create$/);
  await assertChallengeIsNotInList(page, testTitles.dailyLimitThird);
});

test("6. Deletion cascade: delete a riddle and remove its attempts and related data", async ({
  browser,
}) => {
  const authorSession = await openSeedPage(browser, "alessio");
  const solverSession = await openSeedPage(browser, "garbu");

  try {
    const createdChallenge = await createChallenge(
      authorSession.page,
      buildChallengeData(testTitles.deleteCascade),
    );

    await solverSession.page.goto(createdChallenge.url);
    await solverSession.page.getByTestId("attempt-pattern").fill("^dog$");
    await solverSession.page
      .getByTestId("attempt-submit")
      .click();

    await expect(
      solverSession.page.getByText("NOT SOLVED", { exact: true }).first(),
    ).toBeVisible();

    const attemptsBeforeDeleteResponse = await solverSession.page.request.get(
      `${backendApiUrl}/challenges/${createdChallenge.id}/attempts/me`,
    );

    expect(attemptsBeforeDeleteResponse.ok()).toBeTruthy();

    const attemptsBeforeDelete = (await attemptsBeforeDeleteResponse.json()) as {
      attempts: unknown[];
    };

    expect(attemptsBeforeDelete.attempts.length).toBeGreaterThan(0);

    await authorSession.page.goto(createdChallenge.url);
    authorSession.page.once("dialog", (dialog) => dialog.accept());
    await authorSession.page
      .getByTestId("delete-riddle-submit")
      .click();

    await expect(authorSession.page).toHaveURL(/\/challenges$/);

    await authorSession.page.goto(createdChallenge.url);
    await expect(
      authorSession.page.getByText("Challenge not found."),
    ).toBeVisible();

    const attemptsAfterDeleteResponse = await solverSession.page.request.get(
      `${backendApiUrl}/challenges/${createdChallenge.id}/attempts/me`,
    );

    expect(attemptsAfterDeleteResponse.ok()).toBeTruthy();

    const attemptsAfterDelete = (await attemptsAfterDeleteResponse.json()) as {
      attempts: unknown[];
    };

    expect(attemptsAfterDelete.attempts).toHaveLength(0);
  } finally {
    await authorSession.context.close();
    await solverSession.context.close();
  }
});

test("7. Ownership rule: creator cannot solve their own riddle", async ({
  browser,
}) => {
  const { context, page } = await openSeedPage(browser, "kiferX");

  try {
    const createdChallenge = await createChallenge(
      page,
      buildChallengeData(testTitles.ownRiddle),
    );

    await expect(
      page.getByText("You cannot solve your own riddle."),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Submit attempt/i }),
    ).toHaveCount(0);

    const response = await postBackend(
      page,
      `/challenges/${createdChallenge.id}/attempts`,
      {
        proposedPattern: "^cat$",
        flags: "",
      },
    );

    expect(response.status()).toBe(403);

    const body = (await response.json()) as {
      error?: {
        code?: string;
        message?: string;
      };
    };

    expect(body.error?.code).toBe("CANNOT_SOLVE_OWN_CHALLENGE");
  } finally {
    await context.close();
  }
});

test("8. Solved persistence: after solving, reload keeps it solved and blocks further attempts", async ({
  browser,
}) => {
  const authorSession = await openSeedPage(browser, "wedgeridoo");
  const solverSession = await openPrimaryPage(browser);

  try {
    const createdChallenge = await createChallenge(
      authorSession.page,
      buildChallengeData(testTitles.solvedPersistence),
    );

    await solverSession.page.goto(createdChallenge.url);
    await expect(
      solverSession.page.getByText("Attempts remaining: 5 / 5"),
    ).toBeVisible();

    await solverSession.page.getByTestId("attempt-pattern").fill("^cat$");
    await solverSession.page
      .getByTestId("attempt-submit")
      .click();

    await expect(
      solverSession.page.getByText("SOLVED", { exact: true }).first(),
    ).toBeVisible();

    await expect(
      solverSession.page.getByText("You already solved this riddle."),
    ).toBeVisible();

    await solverSession.page.reload();

    await expect(
      solverSession.page.getByText("You already solved this riddle."),
    ).toBeVisible();

    await expect(
      solverSession.page.getByRole("button", { name: /Submit attempt/i }),
    ).toHaveCount(0);

    const secondAttemptResponse = await postBackend(
      solverSession.page,
      `/challenges/${createdChallenge.id}/attempts`,
      {
        proposedPattern: "^cat$",
        flags: "",
      },
    );

    expect(secondAttemptResponse.status()).toBe(409);

    const body = (await secondAttemptResponse.json()) as {
      error?: {
        code?: string;
      };
    };

    expect(body.error?.code).toBe("CHALLENGE_ALREADY_SOLVED");
  } finally {
    await authorSession.context.close();
    await solverSession.context.close();
  }
});

test("9. Attempt limit: max 5 attempts per riddle before game over", async ({
  browser,
}) => {
  const authorSession = await openSeedPage(browser, "francescoGolino");
  const solverSession = await openPrimaryPage(browser);

  try {
    const createdChallenge = await createChallenge(
      authorSession.page,
      buildChallengeData(testTitles.attemptLimit),
    );

    await solverSession.page.goto(createdChallenge.url);

    await expect(
      solverSession.page.getByText("Attempts remaining: 5 / 5"),
    ).toBeVisible();

    const wrongPatterns = ["^dog1$", "^dog2$", "^dog3$", "^dog4$", "^dog5$"];

    for (let index = 0; index < wrongPatterns.length; index += 1) {
      const wrongPattern = wrongPatterns[index];
      const expectedRemaining = 4 - index;

      const submitButton = solverSession.page.getByTestId("attempt-submit");

      await expect(submitButton).toBeVisible();
      await expect(submitButton).toBeEnabled();

      await solverSession.page.getByTestId("attempt-pattern").fill(wrongPattern);

      await expect(
        solverSession.page.getByTestId("attempt-pattern"),
      ).toHaveValue(wrongPattern);

      const attemptResponsePromise = solverSession.page.waitForResponse(
        (response) =>
          response
            .url()
            .includes(`/api/challenges/${createdChallenge.id}/attempts`) &&
          response.request().method() === "POST",
      );

      await submitButton.click();

      const attemptResponse = await attemptResponsePromise;

      expect(attemptResponse.status()).toBe(201);

      await expect(
        solverSession.page.getByText(
          `Attempts remaining: ${expectedRemaining} / 5`,
        ),
      ).toBeVisible({ timeout: 10_000 });

      await expect(
        solverSession.page.getByText("NOT SOLVED", { exact: true }).first(),
      ).toBeVisible();

      await expect(
        solverSession.page.getByText(wrongPattern, { exact: true }).first(),
      ).toBeVisible();
    }

    await expect(
      solverSession.page.getByText("Attempts remaining: 0 / 5"),
    ).toBeVisible({ timeout: 10_000 });

    await expect(
      solverSession.page.getByText("Game over! You have run out of attempts."),
    ).toBeVisible();

    await expect(
      solverSession.page.getByRole("button", { name: /Submit attempt/i }),
    ).toHaveCount(0);
  } finally {
    await authorSession.context.close();
    await solverSession.context.close();
  }
});

test("10. Profile flow: upload avatar -> change username -> reload and verify persistence", async ({
  browser,
}) => {
  const { context, page, user } = await openPrimaryPage(browser);

  try {
    await page.goto("/profile");

    const avatarPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEUlEQVR4nGPgX1XxH4QZYAwASZYIwTnO4VoAAAAASUVORK5CYII=",
      "base64",
    );

    await page.getByTestId("avatar-upload").setInputFiles({
      name: testProfile.avatarFileName,
      mimeType: testProfile.avatarMimeType,
      buffer: avatarPng,
    });

    const uploadedAvatar = page.locator('img[alt$=" avatar"]');
    await expect(uploadedAvatar).toBeVisible();

    const uploadedAvatarSrc = await uploadedAvatar.getAttribute("src");
    expect(uploadedAvatarSrc).toContain("/uploads/avatars/");

    await page.getByTestId("profile-username").fill(testProfile.updatedUsername);
    await page.getByTestId("profile-save").click();

    await expect(page.getByText("Profile updated.")).toBeVisible();
    await expectNavbarProfileLink(page, testProfile.updatedUsername);

    await page.reload();

    await expect(page.getByTestId("profile-username")).toHaveValue(
      testProfile.updatedUsername,
    );
    await expect(
      page.getByAltText(`${testProfile.updatedUsername} avatar`),
    ).toBeVisible();

    const persistedAvatarSrc = await page
      .getByAltText(`${testProfile.updatedUsername} avatar`)
      .getAttribute("src");

    expect(persistedAvatarSrc).toContain("/uploads/avatars/");

    primaryUser = {
      ...user,
      username: testProfile.updatedUsername,
    };

    primaryStorageState = await page.context().storageState();
  } finally {
    await context.close();
  }
});

test("11. Security: challenge text is escaped and does not execute XSS payloads", async ({
  browser,
}) => {
  const { context, page } = await openSeedPage(browser, "denom");

  try {
    const xssPayload = `<script>window.__regexriddleXss = true</script>`;
    const createdChallenge = await createChallenge(
      page,
      buildChallengeData(testTitles.xssEscaping, {
        description: xssPayload,
      }),
    );

    await expect(page).toHaveURL(
      new RegExp(`/challenges/${escapeRegExp(createdChallenge.id)}$`),
    );
    await expect(page.locator("h1").filter({ hasText: testTitles.xssEscaping })).toBeVisible();
    await expect(page.getByText(xssPayload)).toBeVisible();

    const xssExecuted = await page.evaluate(() => Boolean((window as Window & { __regexriddleXss?: boolean }).__regexriddleXss));
    expect(xssExecuted).toBe(false);

    await page.goto("/challenges");
    await page.getByTestId("challenge-filter").fill(testTitles.xssEscaping);
    await expect(page.getByTestId("challenge-card").filter({ hasText: testTitles.xssEscaping })).toBeVisible();

    const xssExecutedAfterListRender = await page.evaluate(() =>
      Boolean((window as Window & { __regexriddleXss?: boolean }).__regexriddleXss),
    );
    expect(xssExecutedAfterListRender).toBe(false);
  } finally {
    await context.close();
  }
});

test("12. Security: unsafe regex is rejected and not persisted", async ({
  browser,
}) => {
  const { context, page } = await openSeedPage(browser, "alexandrix");

  try {
    const unsafeChallenge = buildChallengeData(testTitles.unsafeRegex, {
      secretPattern: "^(a+)+$",
      matchingExample: "aaaa",
      nonMatchingExample: "b",
      positiveControls: "aaaa",
      negativeControls: "b",
    });

    const response = await postBackend(
      page,
      "/challenges",
      toCreateChallengePayload(unsafeChallenge),
    );

    expect(response.status()).toBe(400);

    const body = (await response.json()) as {
      error?: {
        code?: string;
      };
    };

    expect(body.error?.code).toBe("REGEX_VALIDATION_ERROR");
    await assertChallengeIsNotInList(page, testTitles.unsafeRegex);
  } finally {
    await context.close();
  }
});

test("13. Security: invalid avatar upload is rejected", async ({ browser }) => {
  const { context, page } = await openPrimaryPage(browser);

  try {
    await page.goto("/profile");

    await page.getByTestId("avatar-upload").setInputFiles({
      name: "not-an-avatar.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("this is not an image"),
    });

    await expect(
      page.getByText("The avatar file is not valid. Please upload a JPEG, PNG or WebP image."),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
