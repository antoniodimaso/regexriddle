import type { Prisma } from '@prisma/client';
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

export type ChallengeListFilters = {
  q?: string;
  page: number;
  size: number;
};

const publicAuthorSelect = {
  id: true,
  username: true,
  avatarUrl: true
} satisfies Prisma.UserSelect;

const visibleChallengeSelect = {
  id: true,
  title: true,
  description: true,
  positiveExample: true,
  negativeExample: true,
  createdAt: true,
  author: { select: publicAuthorSelect }
} satisfies Prisma.ChallengeSelect;

const challengeForAttemptSelect = {
  id: true,
  authorId: true,
  controlStrings: {
    select: {
      value: true,
      expectedMatch: true
    }
  }
} satisfies Prisma.ChallengeSelect;

function toChallengeCreateInput(data: CreateChallengeData) {
  return {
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
  };
}

function buildVisibleChallengeWhere(q?: string): Prisma.ChallengeWhereInput {
  const normalizedQuery = q?.trim();
  const baseWhere: Prisma.ChallengeWhereInput = { isPublished: true };

  if (!normalizedQuery) {
    return baseWhere;
  }

  return {
    ...baseWhere,
    OR: [
      { title: { contains: normalizedQuery } },
      { description: { contains: normalizedQuery } },
      { positiveExample: { contains: normalizedQuery } },
      { negativeExample: { contains: normalizedQuery } },
      { author: { username: { contains: normalizedQuery } } }
    ]
  };
}

export function countChallengeCreationsForAuthorDay(authorId: string, dayKey: string) {
  return prisma.challengeCreationQuota.count({
    where: { userId: authorId, dayKey }
  });
}

export function createChallenge(data: CreateChallengeData & { quotaDayKey: string; quotaSlot: number }) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const challenge = await tx.challenge.create({
      data: toChallengeCreateInput(data),
      select: visibleChallengeSelect
    });

    await tx.challengeCreationQuota.create({
      data: {
        userId: data.authorId,
        dayKey: data.quotaDayKey,
        slot: data.quotaSlot
      }
    });

    return challenge;
  });
}

export async function findPublishedChallenges({ q, page, size }: ChallengeListFilters) {
  const where = buildVisibleChallengeWhere(q);
  const skip = (page - 1) * size;

  const [items, total] = await prisma.$transaction([
    prisma.challenge.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: size,
      select: visibleChallengeSelect
    }),
    prisma.challenge.count({ where })
  ]);

  return {
    items,
    page,
    size,
    total,
    totalPages: Math.max(1, Math.ceil(total / size))
  };
}

export function findPublishedChallengeDetail(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    select: visibleChallengeSelect
  });
}

export function findPublishedChallengeWithControls(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    select: challengeForAttemptSelect
  });
}

export function findChallengeForDeletion(id: string) {
  return prisma.challenge.findFirst({
    where: { id, isPublished: true },
    select: {
      id: true,
      authorId: true,
      title: true
    }
  });
}

export function deleteChallengeById(id: string) {
  return prisma.challenge.delete({ where: { id } });
}
