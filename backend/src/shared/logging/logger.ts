import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Request } from 'express';
import { env } from '../../config/env.js';

export type LogSeverity = 'info' | 'warn' | 'error';

type ErrorLogInput = {
  message: string;
  error?: unknown;
  request?: Request;
  severity?: LogSeverity;
  source?: string;
  metadata?: Record<string, unknown>;
};

function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitive);
  }

  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (/password|secret|token|cookie|authorization|hash/i.test(key)) {
        output[key] = '[REDACTED]';
      } else {
        output[key] = redactSensitive(nestedValue);
      }
    }
    return output;
  }

  return value;
}

export function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack
    };
  }

  return { message: String(error) };
}

function safeJsonLine(payload: Record<string, unknown>): string {
  const seen = new WeakSet<object>();
  return `${JSON.stringify(payload, (_key, value) => {
    if (typeof value === 'bigint') {
      return value.toString();
    }

    if (value && typeof value === 'object') {
      if (seen.has(value)) {
        return '[Circular]';
      }
      seen.add(value);
    }

    return value;
  })}\n`;
}

export async function writeJsonLog(fileName: string, payload: Record<string, unknown>) {
  const directory = join(process.cwd(), env.logDirectory);
  await mkdir(directory, { recursive: true });
  await appendFile(join(directory, fileName), safeJsonLine(redactSensitive(payload) as Record<string, unknown>), 'utf8');
}

export function logError(input: ErrorLogInput): void {
  const payload = {
    timestamp: new Date().toISOString(),
    severity: input.severity ?? 'error',
    source: input.source ?? 'backend',
    message: input.message,
    requestId: input.request?.requestId ?? null,
    userId: input.request?.session?.userId ?? null,
    method: input.request?.method ?? null,
    path: input.request?.originalUrl ?? null,
    ip: input.request?.ip ?? null,
    userAgent: input.request?.get('user-agent') ?? null,
    error: input.error ? serializeError(input.error) : null,
    metadata: input.metadata ?? null
  };

  void writeJsonLog('error.log', payload).catch((writeError) => {
    console.error('Failed to write error log', serializeError(writeError));
  });

  console.error(`[${payload.timestamp}] ${payload.message}`, payload);
}
