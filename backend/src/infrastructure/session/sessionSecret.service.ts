import { randomBytes } from 'node:crypto';
import { env } from '../../config/env.js';
import {
  createActiveSessionSecretKey,
  findActiveSessionSecretKey,
  listUsableSessionSecretKeys,
  retireExpiredPreviousSessionSecretKeys,
  rotateActiveSessionSecretKey,
  type SessionSecretKeyRecord
} from './sessionSecret.repository.js';
import { publishAuditLog } from '../../modules/audit/audit.public.js';
import { logError } from '../../shared/logging/logger.js';

const WEAK_SECRET_VALUES = new Set([
  'change-me',
  'change-me-with-a-long-random-secret',
  'dev-only-change-this-secret',
  'password',
  'secret',
  'session-secret'
]);

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function generateSessionSecret(): string {
  return randomBytes(32).toString('hex');
}

function assertStrongSecret(secret: string) {
  if (Buffer.byteLength(secret, 'utf8') < env.sessionSecretMinBytes) {
    throw new Error(`Session secret must be at least ${env.sessionSecretMinBytes} bytes long`);
  }

  if (WEAK_SECRET_VALUES.has(secret.trim().toLowerCase())) {
    throw new Error('Session secret is a known weak placeholder value');
  }
}

function shouldRotate(activeKey: SessionSecretKeyRecord, now: Date): boolean {
  const activatedAt = toDate(activeKey.activatedAt);
  const nextRotationAt = addDays(activatedAt, env.sessionSecretRotationDays);
  return nextRotationAt <= now;
}

class SessionSecretService {
  private readonly secrets: string[] = [];
  private initialized = false;

  getSecrets(): string[] {
    if (!this.initialized || this.secrets.length === 0) {
      throw new Error('Session secret service has not been initialized');
    }

    return this.secrets;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.ensureActiveKey();
    await this.retireExpiredPreviousKeys();

    if (env.sessionSecretRotationEnabled) {
      await this.rotateIfDue();
    }

    await this.refreshKeyRing();
    this.initialized = true;
  }

  async rotateIfDue(now = new Date()): Promise<void> {
    if (!env.sessionSecretRotationEnabled) {
      return;
    }

    const activeKey = await findActiveSessionSecretKey();
    if (!activeKey) {
      await this.ensureActiveKey(now);
      await this.refreshKeyRing(now);
      return;
    }

    assertStrongSecret(activeKey.secret);

    if (!shouldRotate(activeKey, now)) {
      await this.refreshKeyRing(now);
      return;
    }

    const retireAfter = addHours(now, env.sessionSecretPreviousGraceHours);
    await rotateActiveSessionSecretKey(generateSessionSecret(), retireAfter, now);
    await this.refreshKeyRing(now);

    publishAuditLog({
      action: 'SESSION_SECRET_ROTATED',
      actorType: 'system',
      outcome: 'success',
      entityType: 'session_secret_key',
      metadata: {
        rotationDays: env.sessionSecretRotationDays,
        previousGraceHours: env.sessionSecretPreviousGraceHours,
        retireAfter
      }
    });
  }

  async retireExpiredPreviousKeys(now = new Date()): Promise<void> {
    const affectedRows = await retireExpiredPreviousSessionSecretKeys(now);

    if (affectedRows > 0) {
      publishAuditLog({
        action: 'SESSION_SECRET_RETIRED',
        actorType: 'system',
        outcome: 'success',
        entityType: 'session_secret_key',
        metadata: { retiredCount: affectedRows }
      });
    }

    await this.refreshKeyRing(now);
  }

  private async ensureActiveKey(now = new Date()): Promise<void> {
    const activeKey = await findActiveSessionSecretKey();

    if (activeKey) {
      assertStrongSecret(activeKey.secret);
      return;
    }

    await createActiveSessionSecretKey(generateSessionSecret(), now);

    publishAuditLog({
      action: 'SESSION_SECRET_BOOTSTRAPPED',
      actorType: 'system',
      outcome: 'success',
      entityType: 'session_secret_key',
      metadata: { minBytes: env.sessionSecretMinBytes }
    });
  }

  private async refreshKeyRing(now = new Date()): Promise<void> {
    const keys = await listUsableSessionSecretKeys(now);

    if (keys.length === 0) {
      throw new Error('No usable session secret keys found');
    }

    const activeKeys = keys.filter((key) => key.status === 'ACTIVE');
    if (activeKeys.length !== 1 || keys[0]?.status !== 'ACTIVE') {
      throw new Error('Session secret key ring must contain exactly one active key as first element');
    }

    for (const key of keys) {
      assertStrongSecret(key.secret);
    }

    this.secrets.splice(0, this.secrets.length, ...keys.map((key) => key.secret));
  }
}

export const sessionSecretService = new SessionSecretService();

export function logSessionSecretStartupFailure(error: unknown): void {
  logError({
    message: 'Failed to initialize session secret key ring',
    error,
    source: 'session-secret-service'
  });
}
