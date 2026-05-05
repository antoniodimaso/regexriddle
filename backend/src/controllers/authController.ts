import bcrypt from 'bcrypt';
import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { toPublicUser } from '../utils/publicUser.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/authSchemas.js';

const PASSWORD_SALT_ROUNDS = 12;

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
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      username: input.username,
      email: input.email,
      passwordHash
    }
  });

  await regenerateSession(req);
  req.session.userId = user.id;
  await saveSession(req);

  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const normalizedLogin = input.emailOrUsername.toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedLogin }, { username: input.emailOrUsername }]
    }
  });

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials');
  }

  await regenerateSession(req);
  req.session.userId = user.id;
  await saveSession(req);

  res.json({ user: toPublicUser(user) });
}

export async function logout(req: Request, res: Response) {
  await destroySession(req);
  res.clearCookie('regexriddle.sid');
  res.status(204).send();
}

export async function me(req: Request, res: Response) {
  if (!req.session.userId) {
    return res.json({ user: null });
  }

  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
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

  const user = await prisma.user.update({
    where: { id: req.session.userId },
    data: {
      ...(input.username !== undefined ? { username: input.username } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {})
    }
  });

  res.json({ user: toPublicUser(user) });
}
