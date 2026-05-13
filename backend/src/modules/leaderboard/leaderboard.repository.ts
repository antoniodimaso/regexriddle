import { prisma } from '../../infrastructure/prisma/client.js';

export function countCreatedChallenges(authorId: string) {
  return prisma.challenge.count({ where: { authorId } });
}

export function findSolvedAttemptsForLeaderboard() {
  return prisma.attempt.findMany({
    where: { isSolved: true },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
      challenge: { select: { id: true } }
    },
    orderBy: { createdAt: 'asc' }
  });
}

export function countAttemptsForSolvedChallengeBefore(
  userId: string,
  challengeId: string,
  solvedAt: Date
) {
  return prisma.attempt.count({
    where: {
      userId,
      challengeId,
      createdAt: { lte: solvedAt }
    }
  });
}

export function countAttemptsForUser(userId: string) {
  return prisma.attempt.count({ where: { userId } });
}

export function findSolvedAttemptsForUser(userId: string) {
  return prisma.attempt.findMany({
    where: { userId, isSolved: true },
    select: { challengeId: true, createdAt: true },
    orderBy: { createdAt: 'asc' }
  });
}

export function countFailedAttemptsForUser(userId: string) {
  return prisma.attempt.count({ where: { userId, isSolved: false } });
}
