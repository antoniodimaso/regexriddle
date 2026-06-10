import {
  countAttemptsForSolvedChallengeBefore,
  countAttemptsForUser,
  countCreatedChallenges,
  countFailedAttemptsForUser,
  findSolvedAttemptsForLeaderboard,
  findSolvedAttemptsForUser
} from './leaderboard.repository.js';

export type LeaderboardEntry = {
  user: { id: string; username: string; avatarUrl: string | null };
  solvedCount: number;
  averageAttempts: number;
};

export type UserStats = {
  createdChallenges: number;
  totalAttempts: number;
  failedAttempts: number;
  solvedCount: number;
  averageAttemptsPerSolved: number;
};

type SolvedAttempt = Awaited<ReturnType<typeof findSolvedAttemptsForLeaderboard>>[number];

export async function getLeaderboardEntries(options: { limit?: number } = {}): Promise<LeaderboardEntry[]> {
  const limit = options.limit ?? 10;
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

  const entries: LeaderboardEntry[] = [];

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
        : attemptsForSolvedChallenges.reduce((sum: number, count: number) => sum + count, 0) / solvedCount;

    entries.push({
      user: stat.user,
      solvedCount,
      averageAttempts
    });
  }

  entries.sort((a, b) => b.solvedCount - a.solvedCount || a.averageAttempts - b.averageAttempts);

  return entries.slice(0, limit);
}

export async function getMyStatsForUser(userId: string): Promise<UserStats> {
  const [createdChallenges, totalAttempts, solvedAttempts, failedAttempts] = await Promise.all([
    countCreatedChallenges(userId),
    countAttemptsForUser(userId),
    findSolvedAttemptsForUser(userId),
    countFailedAttemptsForUser(userId)
  ]);

  const solvedAtByChallengeId = new Map<string, Date>();
  for (const attempt of solvedAttempts) {
    if (!solvedAtByChallengeId.has(attempt.challengeId)) {
      solvedAtByChallengeId.set(attempt.challengeId, attempt.createdAt);
    }
  }

  const attemptsForSolvedChallenges = await Promise.all(
    [...solvedAtByChallengeId.entries()].map(([challengeId, solvedAt]) =>
      countAttemptsForSolvedChallengeBefore(userId, challengeId, solvedAt)
    )
  );

  const solvedCount = solvedAtByChallengeId.size;
  const averageAttemptsPerSolved =
    solvedCount === 0
      ? 0
      : attemptsForSolvedChallenges.reduce((sum: number, count: number) => sum + count, 0) / solvedCount;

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
