import { prisma } from '../../infrastructure/prisma/client.js';

export function findSolvedAttempt(challengeId: string, userId: string) {
  return prisma.attempt.findFirst({
    where: { challengeId, userId, isSolved: true },
    select: { id: true }
  });
}

export function countAttemptsForChallengeAndUser(challengeId: string, userId: string) {
  return prisma.attempt.count({
    where: { challengeId, userId }
  });
}

export function createAttempt(data: {
  challengeId: string;
  userId: string;
  proposedPattern: string;
  flags: string;
  evaluation: {
    positiveMatchedCount: number;
    negativeCorrectCount: number;
    totalPositive: number;
    totalNegative: number;
    isSolved: boolean;
  };
}) {
  return prisma.attempt.create({
    data: {
      challengeId: data.challengeId,
      userId: data.userId,
      proposedPattern: data.proposedPattern,
      flags: data.flags,
      ...data.evaluation
    }
  });
}

export function findAttemptsForChallengeAndUser(challengeId: string, userId: string) {
  return prisma.attempt.findMany({
    where: { challengeId, userId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function countAttemptsByChallengeIds(challengeIds: string[]): Promise<Map<string, number>> {
  if (challengeIds.length === 0) return new Map();

  const rows = await prisma.attempt.groupBy({
    by: ['challengeId'],
    where: { challengeId: { in: challengeIds } },
    _count: { _all: true }
  });

  return new Map(rows.map((row: { challengeId: string; _count: { _all: number } }) => [row.challengeId, row._count._all]));
}

export async function findSolvedChallengeIdsForUser(userId: string, challengeIds: string[]): Promise<Set<string>> {
  if (challengeIds.length === 0) return new Set();

  const rows = await prisma.attempt.findMany({
    where: { userId, challengeId: { in: challengeIds }, isSolved: true },
    select: { challengeId: true },
    distinct: ['challengeId']
  });

  return new Set(rows.map((row: { challengeId: string }) => row.challengeId));
}
