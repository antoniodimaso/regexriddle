import { apiRequest } from "./client";
import type { LeaderboardEntry } from "../types/leaderboard";

export const leaderboardApi = {
  async getLeaderboard() {
    const data = await apiRequest<{ leaderboard: LeaderboardEntry[] }>("/leaderboard");
    return data.leaderboard;
  }
};
