import type { PublicUser } from "./auth";

export type LeaderboardEntry = {
  rank?: number;
  userId?: string;
  username: string;
  avatarUrl?: string | null;
  solvedCount: number;
  averageAttempts: number;
  user?: PublicUser;
};

export type UserStats = {
  username?: string;
  createdChallenges?: number;
  solvedChallenges?: number;
  totalAttempts?: number;
  averageAttempts?: number;
  rank?: number | null;
};
