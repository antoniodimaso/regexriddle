import { getLeaderboardEntries, getMyStatsForUser } from './leaderboard.service.js';

export type LeaderboardEntryRecord = Awaited<ReturnType<typeof getLeaderboardEntries>>[number];
export type UserStatsRecord = Awaited<ReturnType<typeof getMyStatsForUser>>;

export const leaderboardPublicApi = {
  getLeaderboardEntries,
  getMyStatsForUser,
  getStatsForUser: getMyStatsForUser
};
