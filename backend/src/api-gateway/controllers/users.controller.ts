import type { Request, Response } from 'express';
import { publishAuditLog } from '../../modules/audit/audit.public.js';
import { usersPublicApi } from '../../modules/users/users.public.js';
import { profileUsernameParamSchema, updateProfileSchema } from '../../modules/users/users.schemas.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { buildPublicUserProfileDto } from '../composers/user.composer.js';
import { toUserDto } from '../dto/user.dto.js';
import { publishCommandEvents } from '../domainEvents.js';
import { requireAuthenticatedUser } from '../requestContext.js';

export async function getPublicUserProfile(req: Request, res: Response) {
  const { username } = profileUsernameParamSchema.parse(req.params);
  const profile = await buildPublicUserProfileDto(username);

  res.json({ profile });
}

export async function updateProfile(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);
  const input = updateProfileSchema.parse(req.body);

  try {
    const result = await usersPublicApi.updateOwnProfile(userId, input);

    publishCommandEvents(req, userId, result.events);

    res.json({ user: toUserDto(result.data) });
  } catch (error) {
    publishAuditLog({
      req,
      userId,
      action: 'USER_PROFILE_UPDATE',
      outcome: 'failure',
      entityType: 'user',
      entityId: userId
    });
    throw error;
  }
}

export async function uploadAvatar(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);

  if (!req.file) {
    throw new ApiError(400, 'Avatar image is required', 'UPLOAD_ERROR');
  }

  try {
    const result = await usersPublicApi.uploadOwnAvatar(userId, req.file);

    publishCommandEvents(req, userId, result.events);

    res.json({ user: toUserDto(result.data.user), avatarUrl: result.data.avatarUrl });
  } catch (error) {
    publishAuditLog({
      req,
      userId,
      action: 'USER_AVATAR_UPLOAD',
      outcome: 'failure',
      entityType: 'user',
      entityId: userId,
      metadata: {
        declaredMimeType: req.file.mimetype,
        sizeBytes: req.file.size
      }
    });
    throw error;
  }
}
