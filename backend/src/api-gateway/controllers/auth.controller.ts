import type { Request, Response } from 'express';
import { SESSION_COOKIE_NAME } from '../../config/security.js';
import { getOrCreateCsrfToken } from '../../middlewares/csrf.js';
import { publishAuditLog } from '../../modules/audit/audit.public.js';
import { loginSchema, registerSchema } from '../../modules/auth/auth.schemas.js';
import { authPublicApi } from '../../modules/auth/auth.public.js';
import { toUserDto } from '../dto/user.dto.js';
import { publishCommandEvents } from '../domainEvents.js';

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
    const result = await authPublicApi.registerUser(input);

    await regenerateSession(req);
    req.session.userId = result.data.id;
    await saveSession(req);

    publishCommandEvents(req, result.data.id, result.events);

    res.status(201).json({ user: toUserDto(result.data) });
  } catch (error) {
    publishAuditLog({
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
    const result = await authPublicApi.loginUser(input);

    await regenerateSession(req);
    req.session.userId = result.data.id;
    await saveSession(req);

    publishCommandEvents(req, result.data.id, result.events);

    res.json({ user: toUserDto(result.data) });
  } catch (error) {
    publishAuditLog({
      req,
      action: 'AUTH_LOGIN',
      actorType: 'anonymous',
      outcome: 'failure',
      entityType: 'user'
    });
    throw error;
  }
}

export async function getCsrfToken(req: Request, res: Response) {
  const csrfToken = getOrCreateCsrfToken(req);

  await saveSession(req);

  res.json({ csrfToken });
}

export async function logout(req: Request, res: Response) {
  const userId = req.session.userId ?? null;

  try {
    const result = await authPublicApi.logoutUser(userId);

    await destroySession(req);
    res.clearCookie(SESSION_COOKIE_NAME);

    publishCommandEvents(req, userId, result.events);

    res.status(204).send();
  } catch (error) {
    publishAuditLog({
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

  const user = await authPublicApi.getAuthenticatedUserById(req.session.userId);
  if (!user) {
    await destroySession(req).catch(() => undefined);
    return res.json({ user: null });
  }

  return res.json({ user: toUserDto(user) });
}
