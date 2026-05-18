import type { PublicUser } from "./auth";

export type LeaderboardEntry = {
  user: PublicUser;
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

export type PublicUserProfile = {
  user: PublicUser;
  stats: UserStats;
};
