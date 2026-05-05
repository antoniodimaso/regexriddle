import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';

export async function getLeaderboard(_req: Request, res: Response) {
  const solvedAttempts = await prisma.attempt.findMany({
    where: { isSolved: true },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
      challenge: { select: { id: true } }
    },
    orderBy: { createdAt: 'asc' }
  });

  const userStats = new Map<
    string,
    {
      user: { id: string; username: string; avatarUrl: string | null };
      solvedChallengeIds: Set<string>;
    }
  >();

  for (const attempt of solvedAttempts) {
    const current = userStats.get(attempt.userId) ?? {
      user: attempt.user,
      solvedChallengeIds: new Set<string>()
    };
    current.solvedChallengeIds.add(attempt.challengeId);
    userStats.set(attempt.userId, current);
  }

  const entries = [];

  for (const [userId, stat] of userStats.entries()) {
    const solvedChallengeIds = [...stat.solvedChallengeIds];
    const attemptsForSolvedChallenges = await Promise.all(
      solvedChallengeIds.map((challengeId) =>
        prisma.attempt.count({
          where: {
            userId,
            challengeId,
            createdAt: {
              lte:
                solvedAttempts.find(
                  (attempt) => attempt.userId === userId && attempt.challengeId === challengeId
                )?.createdAt ?? new Date()
            }
          }
        })
      )
    );

    const solvedCount = solvedChallengeIds.length;
    const averageAttempts =
      solvedCount === 0
        ? 0
        : attemptsForSolvedChallenges.reduce((sum, count) => sum + count, 0) / solvedCount;

    entries.push({
      user: stat.user,
      solvedCount,
      averageAttempts: Number(averageAttempts.toFixed(2))
    });
  }

  entries.sort((a, b) => b.solvedCount - a.solvedCount || a.averageAttempts - b.averageAttempts);

  res.json({ leaderboard: entries.slice(0, 20) });
}

export async function getMyStats(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    throw new ApiError(401, 'Authentication required');
  }

  const [createdChallenges, totalAttempts, solvedAttempts, failedAttempts] = await Promise.all([
    prisma.challenge.count({ where: { authorId: userId } }),
    prisma.attempt.count({ where: { userId } }),
    prisma.attempt.findMany({
      where: { userId, isSolved: true },
      select: { challengeId: true }
    }),
    prisma.attempt.count({ where: { userId, isSolved: false } })
  ]);

  const solvedChallengeIds = new Set(solvedAttempts.map((attempt) => attempt.challengeId));
  const solvedCount = solvedChallengeIds.size;
  const averageAttemptsPerSolved =
    solvedCount === 0 ? 0 : Number((totalAttempts / solvedCount).toFixed(2));

  res.json({
    stats: {
      createdChallenges,
      totalAttempts,
      failedAttempts,
      solvedCount,
      averageAttemptsPerSolved
    }
  });
}
