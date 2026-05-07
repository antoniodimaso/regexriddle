import { apiRequest } from "./client";
import type { LeaderboardEntry } from "../types/leaderboard";

export const leaderboardApi = {
  async getLeaderboard() {
    const data = await apiRequest<{ leaderboard?: LeaderboardEntry[]; entries?: LeaderboardEntry[]; items?: LeaderboardEntry[] }>(
      "/leaderboard"
    );
    return data.leaderboard ?? data.entries ?? data.items ?? [];
  }
};
