import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  next();
}
