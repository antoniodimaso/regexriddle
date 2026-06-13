import type { LeaderboardEntryRecord } from '../../modules/leaderboard/leaderboard.public.js';

export type LeaderboardEntryDto = {
  user: LeaderboardEntryRecord['user'];
  solvedCount: number;
  averageAttempts: number;
};

export function toLeaderboardEntryDto(entry: LeaderboardEntryRecord): LeaderboardEntryDto {
  return {
    user: entry.user,
    solvedCount: entry.solvedCount,
    averageAttempts: Number(entry.averageAttempts.toFixed(2))
  };
}
