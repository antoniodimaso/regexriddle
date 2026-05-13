import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { publishAuditLog } from '../modules/audit/audit.public.js';
import { ApiError } from '../shared/errors/apiError.js';
import { logError } from '../shared/logging/logger.js';

function sendError(res: Response, statusCode: number, message: string, code: string, details?: unknown) {
  return res.status(statusCode).json({
    error: {
      message,
      code,
      details: details ?? null
    }
  });
}

function isPrismaKnownRequestError(err: unknown): err is { code: string; meta?: unknown } {
  return typeof err === 'object' && err !== null && 'code' in err && typeof (err as { code?: unknown }).code === 'string';
}

function auditFailure(req: Request, statusCode: number, code: string) {
  if (statusCode < 500) return;

  publishAuditLog({
    req,
    action: 'SYSTEM_INTERNAL_ERROR',
    actorType: req.session?.userId ? 'user' : 'anonymous',
    outcome: 'failure',
    statusCode,
    entityType: 'http_request',
    entityId: req.requestId ?? null,
    metadata: {
      code,
      method: req.method,
      path: req.originalUrl
    }
  });
}

function logServerError(req: Request, err: unknown, statusCode: number, code: string) {
  if (statusCode < 500) return;

  logError({
    message: 'Unhandled server error while processing request',
    error: err,
    request: req,
    source: 'http',
    metadata: {
      code,
      statusCode
    }
  });
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(res, 400, 'Validation error', 'VALIDATION_ERROR', err.flatten());
  }

  if (err instanceof multer.MulterError) {
    return sendError(res, 400, err.message, 'UPLOAD_ERROR', { field: err.field, code: err.code });
  }

  if (isPrismaKnownRequestError(err) && err.code === 'P2002') {
    return sendError(res, 409, 'Resource already exists', 'RESOURCE_ALREADY_EXISTS', err.meta);
  }

  if (err instanceof ApiError) {
    logServerError(req, err, err.statusCode, err.code);
    auditFailure(req, err.statusCode, err.code);
    return sendError(res, err.statusCode, err.message, err.code, err.details);
  }

  logServerError(req, err, 500, 'INTERNAL_SERVER_ERROR');
  auditFailure(req, 500, 'INTERNAL_SERVER_ERROR');

  return sendError(res, 500, 'Internal server error', 'INTERNAL_SERVER_ERROR', {
    requestId: req.requestId ?? null
  });
}
