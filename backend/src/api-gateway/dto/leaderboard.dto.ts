import type { LeaderboardEntryRecord, UserStatsRecord } from '../../modules/leaderboard/leaderboard.public.js';

export function toLeaderboardEntryDto(entry: LeaderboardEntryRecord) {
  return {
    user: entry.user,
    solvedCount: entry.solvedCount,
    averageAttempts: Number(entry.averageAttempts.toFixed(2))
  };
}

export function toUserStatsDto(stats: UserStatsRecord) {
  return {
    createdChallenges: stats.createdChallenges,
    totalAttempts: stats.totalAttempts,
    failedAttempts: stats.failedAttempts,
    solvedCount: stats.solvedCount,
    averageAttemptsPerSolved: Number(stats.averageAttemptsPerSolved.toFixed(2))
  };
}
