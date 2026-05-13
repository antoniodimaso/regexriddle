import { randomUUID } from 'node:crypto';
import { prisma } from '../prisma/client.js';

export type SessionSecretStatus = 'ACTIVE' | 'PREVIOUS' | 'RETIRED';

export type SessionSecretKeyRecord = {
  id: string;
  secret: string;
  status: SessionSecretStatus;
  createdAt: Date | string;
  activatedAt: Date | string;
  retireAfter: Date | string | null;
};

export async function listUsableSessionSecretKeys(now = new Date()): Promise<SessionSecretKeyRecord[]> {
  return prisma.$queryRaw<SessionSecretKeyRecord[]>`
    SELECT "id", "secret", "status", "createdAt", "activatedAt", "retireAfter"
    FROM "SessionSecretKey"
    WHERE
      "status" = 'ACTIVE'
      OR ("status" = 'PREVIOUS' AND ("retireAfter" IS NULL OR "retireAfter" > ${now}))
    ORDER BY
      CASE "status" WHEN 'ACTIVE' THEN 0 ELSE 1 END ASC,
      "activatedAt" DESC
  `;
}

export async function findActiveSessionSecretKey(): Promise<SessionSecretKeyRecord | null> {
  const rows = await prisma.$queryRaw<SessionSecretKeyRecord[]>`
    SELECT "id", "secret", "status", "createdAt", "activatedAt", "retireAfter"
    FROM "SessionSecretKey"
    WHERE "status" = 'ACTIVE'
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export function createActiveSessionSecretKey(secret: string, now = new Date()) {
  return prisma.$executeRaw`
    INSERT INTO "SessionSecretKey" ("id", "secret", "status", "createdAt", "activatedAt", "retireAfter")
    VALUES (${randomUUID()}, ${secret}, 'ACTIVE', ${now}, ${now}, NULL)
  `;
}

export async function rotateActiveSessionSecretKey(secret: string, retireAfter: Date, now = new Date()) {
  await prisma.$transaction(async (tx: { $executeRaw: typeof prisma.$executeRaw }) => {
    await tx.$executeRaw`
      UPDATE "SessionSecretKey"
      SET "status" = 'PREVIOUS', "retireAfter" = ${retireAfter}
      WHERE "status" = 'ACTIVE'
    `;

    await tx.$executeRaw`
      INSERT INTO "SessionSecretKey" ("id", "secret", "status", "createdAt", "activatedAt", "retireAfter")
      VALUES (${randomUUID()}, ${secret}, 'ACTIVE', ${now}, ${now}, NULL)
    `;
  });
}

export function retireExpiredPreviousSessionSecretKeys(now = new Date()) {
  return prisma.$executeRaw`
    UPDATE "SessionSecretKey"
    SET "status" = 'RETIRED'
    WHERE "status" = 'PREVIOUS' AND "retireAfter" IS NOT NULL AND "retireAfter" <= ${now}
  `;
}
