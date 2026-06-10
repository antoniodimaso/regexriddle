import { apiRequest } from "./client";
import type { LeaderboardEntry } from "../types/leaderboard";

export const leaderboardApi = {
  async getLeaderboard(limit = 10) {
    const data = await apiRequest<{ leaderboard: LeaderboardEntry[]; limit: number }>(`/leaderboard?limit=${limit}`);
    return data.leaderboard;
  }
};
