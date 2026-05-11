import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

const REQUEST_ID_PATTERN = /^[a-zA-Z0-9._:-]{8,128}$/;

function readIncomingRequestId(req: Request): string | undefined {
  const header = req.get('x-request-id');
  if (!header || !REQUEST_ID_PATTERN.test(header)) {
    return undefined;
  }

  return header;
}

export function requestContext(req: Request, res: Response, next: NextFunction) {
  req.requestId = readIncomingRequestId(req) ?? randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
}
