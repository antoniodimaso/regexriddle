export const PASSWORD_SALT_ROUNDS = 12;
export const SESSION_COOKIE_NAME = 'regexriddle.sid';
export const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 6;

export const RATE_LIMITS = {
  register: { keyPrefix: 'register', windowMs: 60_000, maxRequests: 5 },
  login: { keyPrefix: 'login', windowMs: 60_000, maxRequests: 10 },
  attempt: { keyPrefix: 'attempt', windowMs: 60_000, maxRequests: 30 }
} as const;
