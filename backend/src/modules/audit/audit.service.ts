import type { Request } from 'express';
import { createHash } from 'node:crypto';
import { createAuditLog } from './audit.repository.js';
import type { EventActorType, RequestEventContext } from '../../infrastructure/events/eventContext.js';
import { logError } from '../../shared/logging/logger.js';

type AuditOutcome = 'success' | 'failure';
export type AuditActorType = EventActorType;
export type AuditRequestContext = RequestEventContext;

export type AuditEventInput = {
  req?: Request;
  requestContext?: AuditRequestContext;
  userId?: string | null;
  action: string;
  actorType?: AuditActorType;
  entityType?: string | null;
  entityId?: string | null;
  outcome?: AuditOutcome;
  statusCode?: number | null;
  metadata?: Record<string, unknown>;
};

const MAX_METADATA_LENGTH = 4000;
const MAX_USER_AGENT_LENGTH = 512;

function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  return createHash('sha256').update(ip).digest('hex');
}

function truncate(value: string | null | undefined, maxLength: number): string | null {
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
    const context = input.requestContext;
    const userId = input.userId ?? context?.userId ?? req?.session?.userId ?? null;
    const actorType = input.actorType ?? context?.actorType ?? (userId ? 'user' : 'anonymous');

    await createAuditLog({
      userId,
      action: input.action,
      actorType,
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
      outcome: input.outcome ?? 'success',
      requestId: req?.requestId ?? context?.requestId ?? null,
      ipHash: hashIp(req?.ip ?? context?.ip),
      userAgent: truncate(req?.get('user-agent') ?? context?.userAgent, MAX_USER_AGENT_LENGTH),
      method: req?.method ?? context?.method ?? null,
      path: req?.originalUrl ?? context?.path ?? null,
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
