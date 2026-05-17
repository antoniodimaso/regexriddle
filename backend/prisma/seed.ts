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

  const tedHatty = await prisma.user.create({
    data: {
      username: "TedHatty",
      email: "tedhatty@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const kiferX = await prisma.user.create({
    data: {
      username: "kiferX",
      email: "kiferx@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const wedgeridoo = await prisma.user.create({
    data: {
      username: "Wedgeridoo",
      email: "wedgeridoo@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const alessio = await prisma.user.create({
    data: {
      username: "Alessio",
      email: "alessio@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const francescoGolino = await prisma.user.create({
    data: {
      username: "FrancescoGolino",
      email: "francescogolino@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const garbu = await prisma.user.create({
    data: {
      username: "Garbu",
      email: "garbu@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const mortadello = await prisma.user.create({
    data: {
      username: "Mortadello",
      email: "mortadello@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const alexandrix = await prisma.user.create({
    data: {
      username: "Alexandrix",
      email: "alexandrix@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  const denom = await prisma.user.create({
    data: {
      username: "Denom",
      email: "denom@regexriddle.com",
      passwordHash,
      avatarUrl: null
    }
  });

  console.log("Creating challenges...");

  const onlyNumbers = await createChallenge({
    authorId: tedHatty.id,
    title: "Only numbers",
    description: "Find the pattern that accepts strings made only of digits.",
    secretPattern: "^[0-9]+$",
    positiveExample: "12345",
    negativeExample: "abc123",
    positiveControls: ["7", "42", "007", "9000", "123456789"],
    negativeControls: ["", "abc", "12a", "4.2", "one"]
  });

  const lowercaseWord = await createChallenge({
    authorId: kiferX.id,
    title: "Lowercase word",
    description: "This riddle accepts simple lowercase words only.",
    secretPattern: "^[a-z]+$",
    positiveExample: "regex",
    negativeExample: "Regex",
    positiveControls: ["hello", "world", "pattern", "riddle", "code"],
    negativeControls: ["Hello", "abc123", "two words", "snake_case", ""]
  });

  const italianPhone = await createChallenge({
    authorId: wedgeridoo.id,
    title: "Italian mobile number",
    description: "Recognize a compact Italian-style mobile number.",
    secretPattern: "^3[0-9]{9}$",
    positiveExample: "3331234567",
    negativeExample: "2333123456",
    positiveControls: ["3201234567", "3479876543", "3890001112", "3312223334"],
    negativeControls: ["0311234567", "333123456", "33312345678", "333abc4567"]
  });

  const hexColor = await createChallenge({
    authorId: alessio.id,
    title: "Hex color",
    description: "Match six-digit hexadecimal color codes.",
    secretPattern: "^#[0-9A-Fa-f]{6}$",
    positiveExample: "#ff00aa",
    negativeExample: "ff00aa",
    positiveControls: ["#000000", "#FFFFFF", "#12ab9F", "#c0ffee"],
    negativeControls: ["000000", "#FFF", "#gg0000", "#1234567", "#12 456"]
  });

  const slug = await createChallenge({
    authorId: francescoGolino.id,
    title: "URL slug",
    description: "Accept clean lowercase slugs separated by hyphens.",
    secretPattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    positiveExample: "regex-riddle-2026",
    negativeExample: "-regex-riddle",
    positiveControls: ["hello-world", "webtech-2026", "a1-b2-c3", "regex"],
    negativeControls: ["Hello-world", "hello_world", "hello--world", "hello-", "-hello"]
  });

  const productCode = await createChallenge({
    authorId: garbu.id,
    title: "Product code",
    description: "Find the format of a short warehouse product code.",
    secretPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveExample: "ABC-1234",
    negativeExample: "AB-1234",
    positiveControls: ["XYZ-0001", "QWE-9876", "AAA-1111", "REG-2026"],
    negativeControls: ["abc-1234", "ABCD-1234", "ABC1234", "ABC-12A4"]
  });

  const dateIso = await createChallenge({
    authorId: tedHatty.id,
    title: "ISO date",
    description: "Accept dates written in a compact year-month-day format.",
    secretPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveExample: "2026-05-08",
    negativeExample: "08-05-2026",
    positiveControls: ["2025-01-01", "1999-12-31", "2030-09-15", "2026-11-03"],
    negativeControls: ["26-05-08", "2026/05/08", "2026-5-8", "abcd-ef-gh"]
  });

  const username = await createChallenge({
    authorId: kiferX.id,
    title: "Username",
    description: "Accept usernames made of letters, numbers and underscores.",
    secretPattern: "^[A-Za-z][A-Za-z0-9_]{2,15}$",
    positiveExample: "Player_01",
    negativeExample: "01Player",
    positiveControls: ["alice", "Bob_99", "user_name", "A12"],
    negativeControls: ["ab", "1alice", "user-name", "this_username_is_too_long"]
  });

  console.log("Creating attempts...");

  // TedHatty solves several riddles efficiently
  await createAttempt({
    userId: tedHatty.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: tedHatty.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9A-Fa-f]{6}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: tedHatty.id,
    challengeId: productCode.id,
    proposedPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  // Wedgeridoo solves some riddles, with one previous failed attempt
  await createAttempt({
    userId: wedgeridoo.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "[0-9]+",
    positiveMatchedCount: 5,
    negativeCorrectCount: 3,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: wedgeridoo.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "^[0-9]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: wedgeridoo.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9]+(-[a-z0-9]+)*$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: wedgeridoo.id,
    challengeId: username.id,
    proposedPattern: "^[A-Za-z][A-Za-z0-9_]{2,15}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  // Alessio has mixed results
  await createAttempt({
    userId: alessio.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]*$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 4,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: alessio.id,
    challengeId: lowercaseWord.id,
    proposedPattern: "^[a-z]+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: alessio.id,
    challengeId: dateIso.id,
    proposedPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  // FrancescoGolino solves a couple of riddles
  await createAttempt({
    userId: francescoGolino.id,
    challengeId: italianPhone.id,
    proposedPattern: "^3[0-9]{9}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: francescoGolino.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9a-f]{6}$",
    flags: "i",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  // Garbu has several attempts, not all solved
  await createAttempt({
    userId: garbu.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9-]+$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 3,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: false
  });

  await createAttempt({
    userId: garbu.id,
    challengeId: slug.id,
    proposedPattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: garbu.id,
    challengeId: onlyNumbers.id,
    proposedPattern: "^\\d+$",
    positiveMatchedCount: 5,
    negativeCorrectCount: 5,
    totalPositive: 5,
    totalNegative: 5,
    isSolved: true
  });

  // kiferX solves a couple
  await createAttempt({
    userId: kiferX.id,
    challengeId: productCode.id,
    proposedPattern: "^[A-Z]{3}-[0-9]{4}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: kiferX.id,
    challengeId: italianPhone.id,
    proposedPattern: "^3[0-9]{9}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  // A few lighter demo attempts from the extra users
  await createAttempt({
    userId: mortadello.id,
    challengeId: hexColor.id,
    proposedPattern: "^#[0-9A-Fa-f]{6}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 5,
    totalPositive: 4,
    totalNegative: 5,
    isSolved: true
  });

  await createAttempt({
    userId: alexandrix.id,
    challengeId: dateIso.id,
    proposedPattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
    positiveMatchedCount: 4,
    negativeCorrectCount: 4,
    totalPositive: 4,
    totalNegative: 4,
    isSolved: true
  });

  await createAttempt({
    userId: denom.id,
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