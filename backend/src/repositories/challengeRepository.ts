import { prisma } from '../config/prisma.js';

export type CreateChallengeData = {
  authorId: string;
  title: string;
  description?: string;
  secretPattern: string;
  flags: string;
  positiveExample: string;
  negativeExample: string;
  positiveControls: string[];
  negativeControls: string[];
};

const challengePublicInclude = {
  author: { select: { id: true, username: true, avatarUrl: true } },
  _count: { select: { attempts: true } }
} as const;

export function createChallenge(data: CreateChallengeData) {
  return prisma.challenge.create({
    data: {
      authorId: data.authorId,
      title: data.title,
      description: data.description,
      secretPattern: data.secretPattern,
      flags: data.flags,
      positiveExample: data.positiveExample,
      negativeExample: data.negativeExample,
      controlStrings: {
        create: [
          ...data.positiveControls.map((value) => ({ value, expectedMatch: true })),
          ...data.negativeControls.map((value) => ({ value, expectedMatch: false }))
        ]
      }
    },
    include: challengePublicInclude
  });
}

export function findPublishedChallengesForUser(userId?: string) {
  return prisma.challenge.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    include: {
      ...challengePublicInclude,
      attempts: {
        where: { userId: userId ?? '__anonymous__', isSolved: true },
        select: { id: true },
        take: 1
      }
    }
  });
}

export function findPublishedChallengeDetail(id: string, userId?: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: {
      ...challengePublicInclude,
      attempts: {
        where: { userId: userId ?? '__anonymous__' },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          proposedPattern: true,
          flags: true,
          positiveMatchedCount: true,
          negativeCorrectCount: true,
          totalPositive: true,
          totalNegative: true,
          isSolved: true,
          createdAt: true
        }
      }
    }
  });
}

export function findPublishedChallengeWithControls(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: { controlStrings: true }
  });
}

export function countCreatedChallenges(authorId: string) {
  return prisma.challenge.count({ where: { authorId } });
}
