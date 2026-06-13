import dotenv from 'dotenv';

import { SESSION_MAX_AGE_MS } from './security.js';

dotenv.config();

function readInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
}

function minGraceHours(): number {
  return Math.ceil(SESSION_MAX_AGE_MS / (1000 * 60 * 60)) + 1;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: readInt(process.env.PORT, 3000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  regexTimeoutMs: readInt(process.env.REGEX_TIMEOUT_MS, 2000),
  logDirectory: process.env.LOG_DIRECTORY ?? 'logs',
  uploadsRootDirectory: process.env.UPLOADS_ROOT_DIR ?? 'uploads',
  sessionSecretRotationEnabled: readBoolean(process.env.SESSION_SECRET_ROTATION_ENABLED, true),
  sessionSecretRotationDays: Math.max(1, readInt(process.env.SESSION_SECRET_ROTATION_DAYS, 30)),
  sessionSecretRotationCheckMinutes: Math.max(
    1,
    readInt(process.env.SESSION_SECRET_ROTATION_CHECK_MINUTES, 60)
  ),
  sessionSecretPreviousGraceHours: Math.max(
    minGraceHours(),
    readInt(process.env.SESSION_SECRET_PREVIOUS_GRACE_HOURS, minGraceHours())
  ),
  sessionSecretMinBytes: Math.max(32, readInt(process.env.SESSION_SECRET_MIN_BYTES, 32)),
  sessionCleanupIntervalMinutes: Math.max(1, readInt(process.env.SESSION_CLEANUP_INTERVAL_MINUTES, 30))
};

export const isProduction = env.nodeEnv === 'production';
