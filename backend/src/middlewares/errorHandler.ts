import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import multer from 'multer';
import { ZodError } from 'zod';
import { ApiError } from '../utils/apiError.js';

function sendError(res: Response, statusCode: number, message: string, code: string, details?: unknown) {
  return res.status(statusCode).json({
    error: {
      message,
      code,
      details: details ?? null
    }
  });
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(res, 400, 'Validation error', 'VALIDATION_ERROR', err.flatten());
  }

  if (err instanceof multer.MulterError) {
    return sendError(res, 400, err.message, 'UPLOAD_ERROR', { field: err.field, code: err.code });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return sendError(res, 409, 'Resource already exists', 'RESOURCE_ALREADY_EXISTS', err.meta);
    }
  }

  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, 'API_ERROR', err.details);
  }

  console.error(err);
  return sendError(res, 500, 'Internal server error', 'INTERNAL_SERVER_ERROR');
}
