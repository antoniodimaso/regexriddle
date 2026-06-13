import type { UserStatsRecord } from '../../modules/leaderboard/leaderboard.public.js';

export type UserStatsDto = {
  createdChallenges: number;
  totalAttempts: number;
  failedAttempts: number;
  solvedCount: number;
  averageAttemptsPerSolved: number;
};

export function toUserStatsDto(stats: UserStatsRecord): UserStatsDto {
  return {
    createdChallenges: stats.createdChallenges,
    totalAttempts: stats.totalAttempts,
    failedAttempts: stats.failedAttempts,
    solvedCount: stats.solvedCount,
    averageAttemptsPerSolved: Number(stats.averageAttemptsPerSolved.toFixed(2))
  };
}
