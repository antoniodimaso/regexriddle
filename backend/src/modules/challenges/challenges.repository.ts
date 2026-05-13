import { prisma } from '../../infrastructure/prisma/client.js';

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
  author: { select: { id: true, username: true, avatarUrl: true } }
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

export function findPublishedChallenges() {
  return prisma.challenge.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    include: challengePublicInclude
  });
}

export function findPublishedChallengeDetail(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: challengePublicInclude
  });
}

export function findPublishedChallengeWithControls(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: { controlStrings: true }
  });
}
