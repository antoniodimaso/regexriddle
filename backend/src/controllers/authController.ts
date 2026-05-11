import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { AVATAR_UPLOAD_DIR } from '../config/limits.js';
import { SESSION_COOKIE_NAME } from '../config/security.js';
import { auditEvent } from '../services/auditService.js';
import { ApiError } from '../utils/apiError.js';
import { toPublicUser } from '../utils/publicUser.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/authSchemas.js';
import {
  getUserById,
  loginUser,
  registerUser,
  updateAvatarForUser,
  updateProfileForUser
} from '../services/authService.js';

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
}

function destroySession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => (error ? reject(error) : resolve()));
  });
}

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);

  try {
    const user = await registerUser(input);

    await regenerateSession(req);
    req.session.userId = user.id;
    await saveSession(req);

    auditEvent({
      req,
      userId: user.id,
      action: 'AUTH_REGISTER',
      outcome: 'success',
      entityType: 'user',
      entityId: user.id,
      statusCode: 201,
      metadata: { username: user.username }
    });

    res.status(201).json({ user: toPublicUser(user) });
  } catch (error) {
    auditEvent({
      req,
      action: 'AUTH_REGISTER',
      actorType: 'anonymous',
      outcome: 'failure',
      entityType: 'user',
      metadata: { username: input.username }
    });
    throw error;
  }
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);

  try {
    const user = await loginUser(input);

    await regenerateSession(req);
    req.session.userId = user.id;
    await saveSession(req);

    auditEvent({
      req,
      userId: user.id,
      action: 'AUTH_LOGIN',
      outcome: 'success',
      entityType: 'user',
      entityId: user.id,
      metadata: { username: user.username }
    });

    res.json({ user: toPublicUser(user) });
  } catch (error) {
    auditEvent({
      req,
      action: 'AUTH_LOGIN',
      actorType: 'anonymous',
      outcome: 'failure',
      entityType: 'user'
    });
    throw error;
  }
}

export async function logout(req: Request, res: Response) {
  const userId = req.session.userId ?? null;

  try {
    await destroySession(req);
    res.clearCookie(SESSION_COOKIE_NAME);

    auditEvent({
      req,
      userId,
      action: 'AUTH_LOGOUT',
      actorType: userId ? 'user' : 'anonymous',
      outcome: 'success',
      entityType: 'user',
      entityId: userId,
      statusCode: 204
    });

    res.status(204).send();
  } catch (error) {
    auditEvent({
      req,
      userId,
      action: 'AUTH_LOGOUT',
      actorType: userId ? 'user' : 'anonymous',
      outcome: 'failure',
      entityType: 'user',
      entityId: userId
    });
    throw error;
  }
}

export async function me(req: Request, res: Response) {
  if (!req.session.userId) {
    return res.json({ user: null });
  }

  const user = await getUserById(req.session.userId);
  if (!user) {
    await destroySession(req).catch(() => undefined);
    return res.json({ user: null });
  }

  return res.json({ user: toPublicUser(user) });
}

export async function updateProfile(req: Request, res: Response) {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  const userId = req.session.userId;
  const input = updateProfileSchema.parse(req.body);

  try {
    const user = await updateProfileForUser(userId, input);

    auditEvent({
      req,
      userId,
      action: 'USER_PROFILE_UPDATE',
      outcome: 'success',
      entityType: 'user',
      entityId: user.id,
      metadata: {
        usernameChanged: input.username !== undefined,
        avatarUrlChanged: input.avatarUrl !== undefined
      }
    });

    res.json({ user: toPublicUser(user) });
  } catch (error) {
    auditEvent({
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
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  if (!req.file) {
    throw new ApiError(400, 'Avatar image is required');
  }

  const userId = req.session.userId;

  try {
    const extension = getExtensionFromMimeType(req.file.mimetype) ?? extname(req.file.originalname).toLowerCase();
    const filename = `${userId}-${Date.now()}-${randomUUID()}${extension}`;
    const relativePath = join(AVATAR_UPLOAD_DIR, filename).replaceAll('\\', '/');
    const absoluteDirectory = join(process.cwd(), AVATAR_UPLOAD_DIR);
    const absolutePath = join(process.cwd(), relativePath);

    await mkdir(absoluteDirectory, { recursive: true });
    await writeFile(absolutePath, req.file.buffer);

    const avatarUrl = `/${relativePath}`;
    const user = await updateAvatarForUser(userId, avatarUrl);

    auditEvent({
      req,
      userId,
      action: 'USER_AVATAR_UPLOAD',
      outcome: 'success',
      entityType: 'user',
      entityId: user.id,
      metadata: {
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size
      }
    });

    res.json({ user: toPublicUser(user), avatarUrl });
  } catch (error) {
    auditEvent({
      req,
      userId,
      action: 'USER_AVATAR_UPLOAD',
      outcome: 'failure',
      entityType: 'user',
      entityId: userId,
      metadata: {
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size
      }
    });
    throw error;
  }
}

function getExtensionFromMimeType(mimeType: string): string | undefined {
  const extensions: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif'
  };

  return extensions[mimeType];
}
