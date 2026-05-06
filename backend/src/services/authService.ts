import bcrypt from 'bcrypt';
import { PASSWORD_SALT_ROUNDS } from '../config/security.js';
import { ApiError } from '../utils/apiError.js';
import {
  createUser,
  findUserById,
  findUserByLogin,
  updateUserAvatar,
  updateUserProfile
} from '../repositories/userRepository.js';

export async function registerUser(input: { username: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

  return createUser({
    username: input.username,
    email: input.email,
    passwordHash
  });
}

export async function loginUser(input: { emailOrUsername: string; password: string }) {
  const normalizedLogin = input.emailOrUsername.toLowerCase();
  const user = await findUserByLogin(input.emailOrUsername, normalizedLogin);

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials');
  }

  return user;
}

export async function getUserById(id: string) {
  return findUserById(id);
}

export async function updateProfileForUser(
  id: string,
  input: { username?: string; avatarUrl?: string | null }
) {
  return updateUserProfile(id, input);
}

export async function updateAvatarForUser(id: string, avatarUrl: string) {
  return updateUserAvatar(id, avatarUrl);
}
