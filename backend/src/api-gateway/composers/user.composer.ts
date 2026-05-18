import { leaderboardPublicApi } from '../../modules/leaderboard/leaderboard.public.js';
import { usersPublicApi } from '../../modules/users/users.public.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { toPublicUserProfileDto } from '../dto/user.dto.js';

export async function buildPublicUserProfileDto(username: string) {
  const user = await usersPublicApi.getPublicUserByUsername(username);

  if (!user) {
    throw new ApiError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const stats = await leaderboardPublicApi.getStatsForUser(user.id);

  return toPublicUserProfileDto({ user, stats });
}
