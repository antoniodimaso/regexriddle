import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Password123";

type SeedChallengeInput = {
  authorId: string;
  title: string;
  description: string;
  secretPattern: string;
  flags?: string;
  positiveExample: string;
  negativeExample: string;
  positiveControls: string[];
  negativeControls: string[];
};

async function createChallenge(input: SeedChallengeInput) {
  return prisma.challenge.create({
    data: {
      authorId: input.authorId,
      title: input.title,
      description: input.description,
      secretPattern: input.secretPattern,
      flags: input.flags ?? "",
      positiveExample: input.positiveExample,
      negativeExample: input.negativeExample,
      controlStrings: {
        create: [
          ...input.positiveControls.map((value) => ({
            value,
            expectedMatch: true
          })),
          ...input.negativeControls.map((value) => ({
            value,
            expectedMatch: false
          }))
        ]
      }
    }
  });
}

async function createAttempt(input: {
  userId: string;
  challengeId: string;
  proposedPattern: string;
  flags?: string;
  positiveMatchedCount: number;
  negativeCorrectCount: number;
  totalPositive: number;
  totalNegative: number;
  isSolved: boolean;
}) {
  return prisma.attempt.create({
    data: {
      userId: input.userId,
      challengeId: input.challengeId,
      proposedPattern: input.proposedPattern,
      flags: input.flags ?? "",
      positiveMatchedCount: input.positiveMatchedCount,
      negativeCorrectCount: input.negativeCorrectCount,
      totalPositive: input.totalPositive,
      totalNegative: input.totalNegative,
      isSolved: input.isSolved
    }
  });
}

async function main() {
  console.log("Resetting database...");

  await prisma.$executeRaw`DELETE FROM "Session"`;
  await prisma.attempt.deleteMany();
  await prisma.controlString.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.challengeCreationQuota.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  console.log("Creating users...");

  const antonio = await prisma.user.create({
    data: {
      username: "antonio",
      email: "antonio@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const matteo = await prisma.user.create({
    data: {
      username: "matteo",
      email: "matteo@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const luca = await prisma.user.create({
    data: {
      username: "luca",
      email: "luca@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const giulia = await prisma.user.create({
    data: {
      username: "giulia",
      email: "giulia@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const sofia = await prisma.user.create({
    data: {
      username: "sofia",
      email: "sofia@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const marco = await prisma.user.create({
    data: {
      username: "marco",
      email: "marco@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const elena = await prisma.user.create({
    data: {
      username: "elena",
      email: "elena@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const andrea = await prisma.user.create({
    data: {
      username: "andrea",
      email: "andrea@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  const chiara = await prisma.user.create({
    data: {
      username: "chiara",
      email: "chiara@regexriddle.test",
      passwordHash,
      avatarUrl: null
    }
  });

  console.log("Creating challenges...");

  const onlyNumbers = await createChallenge({
    authorId: antonio.id,
    title: "Only numbers",
    description: "Find the pattern that accepts strings made only of digits.",
    secretPattern: "^[0-9]+$",
    positiveExample: "12345",
    negativeExample: "abc123",
    positiveControls: ["7", "42", "007", "9000", "123456789"],
    negativeControls: ["", "abc", "12a", "4.2", "one"]
  });

  const lowercaseWord = await createChallenge({
    authorId: matteo.id,
    title: "Lowercase word",
    description: "This riddle accepts simple lowercase words only.",
    secretPattern: "^[a-z]+$",
    positiveExample: "regex",
    negativeExample: "Regex",
    positiveControls: ["hello", "world", "pattern", "riddle", "code"],
    negativeControls: ["Hello", "abc123", "two words", "snake_case", ""]
  });

  const italianPhone = await createChallenge({
    authorId: luca.id,
    title: "Italian mobile number",
    description: "Recognize a compact Italian-style mobile number.",
    secretPattern: "^3[0-9]{9}$",
    positiveExample: "3331234567",
    negativeExample: "2333123456",
    positiveControls: ["3201234567", "3479876543", "3890001112", "3312223334"],
    negativeControls: ["0311234567", "333123456", "33312345678", "333abc4567"]
  });

  const hexColor = await createChallenge({
    authorId: giulia.id,
    title: "Hex color",
    description: "Match six-digit hexadecimal color codes.",
    secretPattern: "^#[0-9A-Fa-f]{6}$",
    positiveExample: "#ff00aa",
    negativeExample: "ff00aa",
    positiveControls: ["#000000", "#FFFFFF", "#12ab9F", "#c0ffee"],
    negativeControls: ["000000", "#FFF", "#gg0000", "#1234567", "#12 456"]
  });

  const slug = await createChallenge({
    authorId: sofia.id,
    title: "URL slug",
    description: "Accept clean lowercase slugs separated by hyphens.",
    secretPattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    positiveExample: "regex-riddle-2026",
    negativeExample: "-regex-riddle",
    positiveControls: ["hello-world", "webtech-2026", "a1-b2-c3", "regex"],
    negativeControls: ["Hello-world", "hello_world", "hello--world", "hello-", "-hello"]
  });

  const productCode = await createChallenge({
    authorId: marco.id,
    title: "Product code",
    description: "Find the format of a short warehouse product code.",
    secretPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveExample: "ABC-1234",
    negativeExample: "AB-1234",
    positiveControls: ["XYZ-0001", "QWE-9876", "AAA-1111", "REG-2026"],
    negativeControls: ["abc-1234", "ABCD-1234", "ABC1234", "ABC-12A4"]
  });

  const dateIso = await createChallenge({
    authorId: antonio.id,
    title: "ISO date",
    description: "Accept dates written in a compact year-month-day format.",
    secretPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveExample: "2026-05-08",
    negativeExample: "08-05-2026",
    positiveControls: ["2025-01-01", "1999-12-31", "2030-09-15", "2026-11-03"],
    negativeControls: ["26-05-08", "2026/05/08", "2026-5-8", "abcd-ef-gh"]
  });

  const username = await createChallenge({
    authorId: matteo.id,
    title: "Username",
    description: "Accept usernames made of letters, numbers and underscores.",
    secretPattern: "^[A-Za-z][A-Za-z0-9_]{2,15}$",
    positiveExample: "Player_01",
    negativeExample: "01Player",
    positiveControls: ["alice", "Bob_99", "user_name", "A12"],
    negativeControls: ["ab", "1alice", "user-name", "this_username_is_too_long"]
  });

  console.log("Creating attempts...");

  await createAttempt({
    userId: antonio.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: antonio.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9A-Fa-f]{6}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: antonio.id,
    challengeId: productCode.id,
    proposedPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: luca.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "[0-9]+",
    positiveMatchedCount: 5,
    negativeCorrectCount: 3,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: luca.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "^[0-9]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: luca.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9]+(-[a-z0-9]+)*$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: luca.id,
    challengeId: username.id,
    proposedPattern: "^[A-Za-z][A-Za-z0-9_]{2,15}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: giulia.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]*$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 4,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: giulia.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: giulia.id,
    challengeId: dateIso.id,
    proposedPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: sofia.id,
    challengeId: italianPhone.id,
    proposedPattern: "^3[0-9]{9}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: sofia.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9a-f]{6}$",
    flags: "i",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: marco.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9-]+$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 3,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: marco.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: marco.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "^\\d+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: matteo.id,
    challengeId: productCode.id,
    proposedPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: matteo.id,
    challengeId: italianPhone.id,
    proposedPattern: "^3[0-9]{9}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: elena.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9A-Fa-f]{6}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: andrea.id,
    challengeId: dateIso.id,
    proposedPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: chiara.id,
    challengeId: username.id,
    proposedPattern: "^[A-Za-z][A-Za-z0-9_]{2,15}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  console.log("Seed completed.");
  console.log(`Demo password for all users: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });