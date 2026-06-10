import type { NextFunction, Request, Response } from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { ApiError } from '../shared/errors/apiError.js';

const CSRF_HEADER_NAME = 'x-csrf-token';

function generateCsrfToken() {
  return randomBytes(32).toString('base64url');
}

function constantTimeEquals(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function getOrCreateCsrfToken(req: Request) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = generateCsrfToken();
  }

  return req.session.csrfToken;
}

export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  const expectedToken = req.session.csrfToken;
  const receivedToken = req.get(CSRF_HEADER_NAME);

  if (!expectedToken || !receivedToken || !constantTimeEquals(receivedToken, expectedToken)) {
    return next(new ApiError(403, 'Invalid or missing CSRF token', 'CSRF_TOKEN_INVALID'));
  }

  return next();
}
