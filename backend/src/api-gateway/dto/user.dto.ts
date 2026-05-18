import type { UserStatsRecord } from '../../modules/leaderboard/leaderboard.public.js';

export type UserDtoSource = {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  createdAt: Date;
};

export type PublicUserDtoSource = {
  id: string;
  username: string;
  avatarUrl: string | null;
  createdAt?: Date;
};

export function toPublicUserDto(user: PublicUserDtoSource) {
  return {
    id: user.id,
    username: user.username,
    avatarUrl: user.avatarUrl,
    ...(user.createdAt ? { createdAt: user.createdAt } : {})
  };
}

export function toUserDto(user: UserDtoSource) {
  return {
    ...toPublicUserDto(user),
    email: user.email,
    createdAt: user.createdAt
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

export function toPublicUserProfileDto(input: { user: PublicUserDtoSource; stats: UserStatsRecord }) {
  return {
    user: toPublicUserDto(input.user),
    stats: toUserStatsDto(input.stats)
  };
}
