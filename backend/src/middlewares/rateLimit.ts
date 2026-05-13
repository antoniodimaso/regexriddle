import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../shared/errors/apiError.js';

type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitKeyStrategy = 'ip' | 'userOrIp';

const buckets = new Map<string, Bucket>();

type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  keyBy?: RateLimitKeyStrategy;
};

function getIdentity(req: Request, keyBy: RateLimitKeyStrategy): string {
  if (keyBy === 'userOrIp' && req.session?.userId) {
    return `user:${req.session.userId}`;
  }

  return `ip:${req.ip ?? 'unknown'}`;
}

function cleanupExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function rateLimit(options: RateLimitOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    cleanupExpiredBuckets(now);

    const identity = getIdentity(req, options.keyBy ?? 'ip');
    const key = `${options.keyPrefix}:${identity}`;
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    current.count += 1;

    if (current.count > options.maxRequests) {
      res.setHeader('Retry-After', Math.ceil((current.resetAt - now) / 1000).toString());
      throw new ApiError(429, 'Too many requests. Try again later.', 'RATE_LIMITED');
    }

    return next();
  };
}
