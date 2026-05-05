import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { idParamSchema } from '../validators/common.js';
import { createAttemptSchema, createChallengeSchema } from '../validators/challengeSchemas.js';
import { assertChallengeConsistency, evaluateAttempt } from '../services/regexEngine.js';

function assertAuthenticatedUser(req: Request): string {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  return req.session.userId;
}

function toChallengeListItem(challenge: {
  id: string;
  title: string;
  description: string | null;
  positiveExample: string;
  negativeExample: string;
  createdAt: Date;
  author: { id: string; username: string; avatarUrl: string | null };
  _count: { attempts: number };
}) {
  return {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    positiveExample: challenge.positiveExample,
    negativeExample: challenge.negativeExample,
    createdAt: challenge.createdAt,
    author: challenge.author,
    attemptsCount: challenge._count.attempts
  };
}

export async function createChallenge(req: Request, res: Response) {
  const authorId = assertAuthenticatedUser(req);
  const input = createChallengeSchema.parse(req.body);

  if (input.positiveControls.length === 0 || input.negativeControls.length === 0) {
    throw new ApiError(400, 'At least one positive and one negative control string are required');
  }

  await assertChallengeConsistency(input);

  const challenge = await prisma.challenge.create({
    data: {
      authorId,
      title: input.title,
      description: input.description,
      secretPattern: input.secretPattern,
      flags: input.flags,
      positiveExample: input.positiveExample,
      negativeExample: input.negativeExample,
      controlStrings: {
        create: [
          ...input.positiveControls.map((value) => ({ value, expectedMatch: true })),
          ...input.negativeControls.map((value) => ({ value, expectedMatch: false }))
        ]
      }
    },
    include: {
      author: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { attempts: true } }
    }
  });

  res.status(201).json({ challenge: toChallengeListItem(challenge) });
}

export async function listChallenges(req: Request, res: Response) {
  const userId = req.session.userId;

  const challenges = await prisma.challenge.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { attempts: true } },
      attempts: {
        where: { userId: userId ?? '__anonymous__', isSolved: true },
        select: { id: true },
        take: 1
      }
    }
  });

  res.json({
    challenges: challenges.map((challenge) => ({
      ...toChallengeListItem(challenge),
      solvedByMe: challenge.attempts.length > 0
    }))
  });
}

export async function getChallenge(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const userId = req.session.userId;

  const challenge = await prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: {
      author: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { attempts: true } },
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

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  res.json({
    challenge: {
      ...toChallengeListItem(challenge),
      myAttempts: challenge.attempts
    }
  });
}

export async function createAttempt(req: Request, res: Response) {
  const userId = assertAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);
  const input = createAttemptSchema.parse(req.body);

  const challenge = await prisma.challenge.findFirst({
    where: { id, isPublished: true },
    include: { controlStrings: true }
  });

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  if (challenge.authorId === userId) {
    throw new ApiError(403, 'Authors cannot solve their own challenges');
  }

  const alreadySolved = await prisma.attempt.findFirst({
    where: { challengeId: id, userId, isSolved: true },
    select: { id: true }
  });

  if (alreadySolved) {
    throw new ApiError(409, 'Challenge already solved by this user');
  }

  const evaluation = await evaluateAttempt(
    input.proposedPattern,
    input.flags,
    challenge.controlStrings.map((controlString) => ({
      value: controlString.value,
      expectedMatch: controlString.expectedMatch
    }))
  );

  const attempt = await prisma.attempt.create({
    data: {
      challengeId: id,
      userId,
      proposedPattern: input.proposedPattern,
      flags: input.flags,
      ...evaluation
    }
  });

  res.status(201).json({ attempt });
}

export async function getMyAttemptsForChallenge(req: Request, res: Response) {
  const userId = assertAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);

  const attempts = await prisma.attempt.findMany({
    where: { challengeId: id, userId },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ attempts });
}
