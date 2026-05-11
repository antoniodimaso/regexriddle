import dotenv from 'dotenv';

dotenv.config();

function readInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: readInt(process.env.PORT, 3000),
  sessionSecret: process.env.SESSION_SECRET ?? 'dev-only-change-this-secret',
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  regexTimeoutMs: readInt(process.env.REGEX_TIMEOUT_MS, 250),
  logDirectory: process.env.LOG_DIRECTORY ?? 'logs'
};

export const isProduction = env.nodeEnv === 'production';
