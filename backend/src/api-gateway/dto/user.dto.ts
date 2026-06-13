import type { UserStatsRecord } from '../../modules/leaderboard/leaderboard.public.js';
import { toUserStatsDto, type UserStatsDto } from './stats.dto.js';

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

export type PublicUserDto = {
  id: string;
  username: string;
  avatarUrl: string | null;
  createdAt?: Date;
};

export type UserDto = PublicUserDto & {
  email: string;
  createdAt: Date;
};

export type PublicUserProfileDto = {
  user: PublicUserDto;
  stats: UserStatsDto;
};

export function toPublicUserDto(user: PublicUserDtoSource): PublicUserDto {
  return {
    id: user.id,
    username: user.username,
    avatarUrl: user.avatarUrl,
    ...(user.createdAt ? { createdAt: user.createdAt } : {})
  };
}

export function toUserDto(user: UserDtoSource): UserDto {
  return {
    ...toPublicUserDto(user),
    email: user.email,
    createdAt: user.createdAt
  };
}

export function toPublicUserProfileDto(input: {
  user: PublicUserDtoSource;
  stats: UserStatsRecord;
}): PublicUserProfileDto {
  return {
    user: toPublicUserDto(input.user),
    stats: toUserStatsDto(input.stats)
  };
}
