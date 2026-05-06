export type LeaderboardEntryForSerialization = {
  user: { id: string; username: string; avatarUrl: string | null };
  solvedCount: number;
  averageAttempts: number;
};

export type UserStatsForSerialization = {
  createdChallenges: number;
  totalAttempts: number;
  failedAttempts: number;
  solvedCount: number;
  averageAttemptsPerSolved: number;
};

export function serializeLeaderboardEntry(entry: LeaderboardEntryForSerialization) {
  return {
    user: entry.user,
    solvedCount: entry.solvedCount,
    averageAttempts: Number(entry.averageAttempts.toFixed(2))
  };
}

export function serializeUserStats(stats: UserStatsForSerialization) {
  return {
    createdChallenges: stats.createdChallenges,
    totalAttempts: stats.totalAttempts,
    failedAttempts: stats.failedAttempts,
    solvedCount: stats.solvedCount,
    averageAttemptsPerSolved: Number(stats.averageAttemptsPerSolved.toFixed(2))
  };
}
