import { prisma } from '../prisma/client.js';

export type StoredSession = {
  data: string;
  expiresAt: Date | string;
};

export async function findSessionById(id: string): Promise<StoredSession | null> {
  const rows = await prisma.$queryRaw<StoredSession[]>`
    SELECT "data", "expiresAt"
    FROM "Session"
    WHERE "id" = ${id}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export function upsertSession(id: string, data: string, expiresAt: Date) {
  return prisma.$executeRaw`
    INSERT INTO "Session" ("id", "data", "expiresAt", "createdAt", "updatedAt")
    VALUES (${id}, ${data}, ${expiresAt}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    ON CONFLICT("id") DO UPDATE SET
      "data" = excluded."data",
      "expiresAt" = excluded."expiresAt",
      "updatedAt" = CURRENT_TIMESTAMP
  `;
}

export function updateSessionExpiry(id: string, expiresAt: Date) {
  return prisma.$executeRaw`
    UPDATE "Session"
    SET "expiresAt" = ${expiresAt}, "updatedAt" = CURRENT_TIMESTAMP
    WHERE "id" = ${id}
  `;
}

export function deleteSession(id: string) {
  return prisma.$executeRaw`
    DELETE FROM "Session"
    WHERE "id" = ${id}
  `;
}

export function deleteExpiredSessions(now = new Date()) {
  return prisma.$executeRaw`
    DELETE FROM "Session"
    WHERE "expiresAt" <= ${now}
  `;
}
