import { randomUUID } from 'node:crypto';
import { prisma } from '../../infrastructure/prisma/client.js';

export type CreateAuditLogData = {
  userId?: string | null;
  action: string;
  actorType?: string;
  entityType?: string | null;
  entityId?: string | null;
  outcome: string;
  requestId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  method?: string | null;
  path?: string | null;
  statusCode?: number | null;
  metadataJson?: string | null;
};

export function createAuditLog(data: CreateAuditLogData) {
  return prisma.$executeRaw`
    INSERT INTO "AuditLog" (
      "id",
      "userId",
      "action",
      "actorType",
      "entityType",
      "entityId",
      "outcome",
      "requestId",
      "ipHash",
      "userAgent",
      "method",
      "path",
      "statusCode",
      "metadataJson"
    ) VALUES (
      ${randomUUID()},
      ${data.userId ?? null},
      ${data.action},
      ${data.actorType ?? 'user'},
      ${data.entityType ?? null},
      ${data.entityId ?? null},
      ${data.outcome},
      ${data.requestId ?? null},
      ${data.ipHash ?? null},
      ${data.userAgent ?? null},
      ${data.method ?? null},
      ${data.path ?? null},
      ${data.statusCode ?? null},
      ${data.metadataJson ?? null}
    )
  `;
}
