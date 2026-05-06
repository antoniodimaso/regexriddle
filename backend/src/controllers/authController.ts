import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { AVATAR_UPLOAD_DIR } from '../config/limits.js';
import { SESSION_COOKIE_NAME } from '../config/security.js';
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
  const user = await registerUser(input);

  await regenerateSession(req);
  req.session.userId = user.id;
  await saveSession(req);

  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const user = await loginUser(input);

  await regenerateSession(req);
  req.session.userId = user.id;
  await saveSession(req);

  res.json({ user: toPublicUser(user) });
}

export async function logout(req: Request, res: Response) {
  await destroySession(req);
  res.clearCookie(SESSION_COOKIE_NAME);
  res.status(204).send();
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

  const input = updateProfileSchema.parse(req.body);
  const user = await updateProfileForUser(req.session.userId, input);

  res.json({ user: toPublicUser(user) });
}

export async function uploadAvatar(req: Request, res: Response) {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  if (!req.file) {
    throw new ApiError(400, 'Avatar image is required');
  }

  const extension = getExtensionFromMimeType(req.file.mimetype) ?? extname(req.file.originalname).toLowerCase();
  const filename = `${req.session.userId}-${Date.now()}-${randomUUID()}${extension}`;
  const relativePath = join(AVATAR_UPLOAD_DIR, filename).replaceAll('\\', '/');
  const absoluteDirectory = join(process.cwd(), AVATAR_UPLOAD_DIR);
  const absolutePath = join(process.cwd(), relativePath);

  await mkdir(absoluteDirectory, { recursive: true });
  await writeFile(absolutePath, req.file.buffer);

  const avatarUrl = `/${relativePath}`;
  const user = await updateAvatarForUser(req.session.userId, avatarUrl);

  res.json({ user: toPublicUser(user), avatarUrl });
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
