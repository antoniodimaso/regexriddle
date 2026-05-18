import type { Express } from 'express';
import { deleteStoredAvatarFile, storeAvatarFile } from '../../infrastructure/storage/avatarStorage.js';
import { commandSucceeded } from '../../shared/application/commandResult.js';
import { logError } from '../../shared/logging/logger.js';
import {
  createUser,
  findAvatarOwnerById,
  findPublicUserByUsername,
  findSessionUserById,
  findUserByLogin,
  updateUserAvatar,
  updateUserProfile
} from './users.repository.js';
import { USER_AVATAR_UPLOADED, USER_PROFILE_UPDATED } from './users.events.js';

export async function registerCredentialsUser(input: { username: string; email: string; passwordHash: string }) {
  return createUser(input);
}

export async function getUserForAuthentication(emailOrUsername: string) {
  const normalizedLogin = emailOrUsername.toLowerCase();
  return findUserByLogin(emailOrUsername, normalizedLogin);
}

export async function getSessionUserById(userId: string) {
  return findSessionUserById(userId);
}

export async function getPublicUserByUsername(username: string) {
  return findPublicUserByUsername(username);
}

export async function updateOwnProfile(userId: string, input: { username?: string }) {
  const user = await updateUserProfile(userId, input);

  return commandSucceeded(user, [
    {
      type: USER_PROFILE_UPDATED,
      payload: {
        userId,
        usernameChanged: input.username !== undefined
      }
    }
  ]);
}

export async function uploadOwnAvatar(userId: string, file: Express.Multer.File) {
  const previousUser = await findAvatarOwnerById(userId);
  const previousAvatarUrl = previousUser?.avatarUrl ?? null;

  const storedAvatar = await storeAvatarFile(userId, file);
  const user = await updateUserAvatar(userId, storedAvatar.avatarUrl);

  try {
    await deleteStoredAvatarFile(previousAvatarUrl, storedAvatar.avatarUrl);
  } catch (error) {
    logError({
      message: 'Failed to delete previous avatar file after avatar upload',
      error,
      severity: 'warn',
      source: 'users.uploadOwnAvatar',
      metadata: { userId, previousAvatarUrl }
    });
  }

  return commandSucceeded(
    { user, avatarUrl: storedAvatar.avatarUrl },
    [
      {
        type: USER_AVATAR_UPLOADED,
        payload: {
          userId,
          avatarUrl: storedAvatar.avatarUrl,
          declaredMimeType: file.mimetype,
          detectedMimeType: storedAvatar.detectedMimeType,
          storedMimeType: storedAvatar.storedMimeType,
          sizeBytes: file.size,
          storedSizeBytes: storedAvatar.storedSizeBytes
        }
      }
    ]
  );
}
