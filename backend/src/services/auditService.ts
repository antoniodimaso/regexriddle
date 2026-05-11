import type { Request } from 'express';
import { createHash } from 'node:crypto';
import { createAuditLog } from '../repositories/auditRepository.js';
import { logError } from '../utils/logger.js';

export type AuditOutcome = 'success' | 'failure';

export type AuditEventInput = {
  req?: Request;
  userId?: string | null;
  action: string;
  actorType?: 'anonymous' | 'user' | 'system';
  entityType?: string | null;
  entityId?: string | null;
  outcome?: AuditOutcome;
  statusCode?: number | null;
  metadata?: Record<string, unknown>;
};

const MAX_METADATA_LENGTH = 4000;
const MAX_USER_AGENT_LENGTH = 300;

function hashIp(ip: string | undefined): string | null {
  if (!ip) return null;
  return createHash('sha256').update(ip).digest('hex');
}

function truncate(value: string | undefined, maxLength: number): string | null {
  if (!value) return null;
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

function serializeMetadata(metadata: Record<string, unknown> | undefined): string | null {
  if (!metadata) return null;

  const json = JSON.stringify(metadata, (_key, value) => {
    if (typeof value === 'bigint') return value.toString();
    if (value instanceof Date) return value.toISOString();
    return value;
  });

  return json.length > MAX_METADATA_LENGTH ? json.slice(0, MAX_METADATA_LENGTH) : json;
}

export async function recordAuditEvent(input: AuditEventInput): Promise<void> {
  try {
    const req = input.req;
    const userId = input.userId ?? req?.session?.userId ?? null;

    await createAuditLog({
      userId,
      action: input.action,
      actorType: input.actorType ?? (userId ? 'user' : 'anonymous'),
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
      outcome: input.outcome ?? 'success',
      requestId: req?.requestId ?? null,
      ipHash: hashIp(req?.ip),
      userAgent: truncate(req?.get('user-agent'), MAX_USER_AGENT_LENGTH),
      method: req?.method ?? null,
      path: req?.originalUrl ?? null,
      statusCode: input.statusCode ?? null,
      metadataJson: serializeMetadata(input.metadata)
    });
  } catch (error) {
    logError({
      message: 'Failed to persist audit log',
      error,
      request: input.req,
      source: 'audit',
      metadata: { action: input.action }
    });
  }
}

export function auditEvent(input: AuditEventInput): void {
  void recordAuditEvent(input);
}
