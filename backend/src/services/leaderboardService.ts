import { countCreatedChallenges } from '../repositories/challengeRepository.js';
import {
  countAttemptsForSolvedChallengeBefore,
  countAttemptsForUser,
  countFailedAttemptsForUser,
  findSolvedAttemptsForLeaderboard,
  findSolvedAttemptsForUser
} from '../repositories/attemptRepository.js';
import type {
  LeaderboardEntryForSerialization,
  UserStatsForSerialization
} from '../serializers/leaderboardSerializer.js';

type SolvedAttempt = Awaited<ReturnType<typeof findSolvedAttemptsForLeaderboard>>[number];

export async function getLeaderboardEntries(): Promise<LeaderboardEntryForSerialization[]> {
  const solvedAttempts = await findSolvedAttemptsForLeaderboard();

  const userStats = new Map<
    string,
    {
      user: { id: string; username: string; avatarUrl: string | null };
      solvedChallengeIds: Set<string>;
      solvedAtByChallengeId: Map<string, Date>;
    }
  >();

  for (const attempt of solvedAttempts) {
    const current = userStats.get(attempt.userId) ?? {
      user: attempt.user,
      solvedChallengeIds: new Set<string>(),
      solvedAtByChallengeId: new Map<string, Date>()
    };

    current.solvedChallengeIds.add(attempt.challengeId);

    if (!current.solvedAtByChallengeId.has(attempt.challengeId)) {
      current.solvedAtByChallengeId.set(attempt.challengeId, attempt.createdAt);
    }

    userStats.set(attempt.userId, current);
  }

  const entries: LeaderboardEntryForSerialization[] = [];

  for (const [userId, stat] of userStats.entries()) {
    const solvedChallengeIds = [...stat.solvedChallengeIds];
    const attemptsForSolvedChallenges = await Promise.all(
      solvedChallengeIds.map((challengeId) =>
        countAttemptsForSolvedChallengeBefore(
          userId,
          challengeId,
          stat.solvedAtByChallengeId.get(challengeId) ?? findFallbackSolvedAt(solvedAttempts, userId, challengeId)
        )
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
      averageAttempts
    });
  }

  entries.sort((a, b) => b.solvedCount - a.solvedCount || a.averageAttempts - b.averageAttempts);

  return entries.slice(0, 20);
}

export async function getMyStatsForUser(userId: string): Promise<UserStatsForSerialization> {
  const [createdChallenges, totalAttempts, solvedAttempts, failedAttempts] = await Promise.all([
    countCreatedChallenges(userId),
    countAttemptsForUser(userId),
    findSolvedAttemptsForUser(userId),
    countFailedAttemptsForUser(userId)
  ]);

  const solvedChallengeIds = new Set(solvedAttempts.map((attempt) => attempt.challengeId));
  const solvedCount = solvedChallengeIds.size;
  const averageAttemptsPerSolved = solvedCount === 0 ? 0 : totalAttempts / solvedCount;

  return {
    createdChallenges,
    totalAttempts,
    failedAttempts,
    solvedCount,
    averageAttemptsPerSolved
  };
}

function findFallbackSolvedAt(
  solvedAttempts: SolvedAttempt[],
  userId: string,
  challengeId: string
): Date {
  return (
    solvedAttempts.find((attempt) => attempt.userId === userId && attempt.challengeId === challengeId)
      ?.createdAt ?? new Date()
  );
}
