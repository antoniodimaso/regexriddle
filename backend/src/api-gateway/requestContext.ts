import type { Request } from 'express';
import { ApiError } from '../shared/errors/apiError.js';
import type { RequestEventContext } from '../infrastructure/events/eventContext.js';

export function requireAuthenticatedUser(req: Request): string {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required', 'AUTH_REQUIRED');
  }

  return req.session.userId;
}

export function getCurrentUserId(req: Request): string | undefined {
  return req.session.userId;
}

export function buildAuditRequestContext(req: Request, userId?: string | null): RequestEventContext {
  const actorUserId = userId ?? req.session.userId ?? null;

  return {
    userId: actorUserId,
    actorType: actorUserId ? 'user' : 'anonymous',
    requestId: req.requestId ?? null,
    ip: req.ip ?? null,
    userAgent: req.get('user-agent') ?? null,
    method: req.method,
    path: req.originalUrl
  };
}
