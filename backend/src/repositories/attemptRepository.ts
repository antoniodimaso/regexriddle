import { prisma } from '../config/prisma.js';
import type { RegexEvaluation } from '../services/regexEngine.js';

export function findSolvedAttempt(challengeId: string, userId: string) {
  return prisma.attempt.findFirst({
    where: { challengeId, userId, isSolved: true },
    select: { id: true }
  });
}

export function createAttempt(data: {
  challengeId: string;
  userId: string;
  proposedPattern: string;
  flags: string;
  evaluation: RegexEvaluation;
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
    select: { challengeId: true }
  });
}

export function countFailedAttemptsForUser(userId: string) {
  return prisma.attempt.count({ where: { userId, isSolved: false } });
}
