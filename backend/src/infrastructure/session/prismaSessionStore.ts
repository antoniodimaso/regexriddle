import session, { type SessionData } from 'express-session';
import { SESSION_MAX_AGE_MS } from '../../config/security.js';
import {
  deleteSession,
  findSessionById,
  updateSessionExpiry,
  upsertSession
} from './session.repository.js';
import { logError } from '../../shared/logging/logger.js';

type StoreCallback<T = unknown> = (error?: unknown, result?: T | null) => void;

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function getExpiry(sessionData: SessionData): Date {
  const cookieExpires = sessionData.cookie?.expires;

  if (cookieExpires) {
    return toDate(cookieExpires);
  }

  return new Date(Date.now() + (sessionData.cookie?.originalMaxAge ?? SESSION_MAX_AGE_MS));
}

function reviveSessionData(data: string): SessionData {
  const parsed = JSON.parse(data) as SessionData;

  if (parsed.cookie?.expires) {
    parsed.cookie.expires = toDate(parsed.cookie.expires as unknown as string | Date);
  }

  return parsed;
}

export class PrismaSessionStore extends session.Store {
  get(sessionId: string, callback: StoreCallback<SessionData>): void {
    void (async () => {
      const record = await findSessionById(sessionId);

      if (!record) {
        callback(null, null);
        return;
      }

      const expiresAt = toDate(record.expiresAt);
      if (expiresAt <= new Date()) {
        await deleteSession(sessionId);
        callback(null, null);
        return;
      }

      callback(null, reviveSessionData(record.data));
    })().catch((error) => {
      logError({ message: 'Failed to read session from database', error, source: 'session-store' });
      callback(error);
    });
  }

  set(sessionId: string, sessionData: SessionData, callback?: StoreCallback): void {
    void (async () => {
      await upsertSession(sessionId, JSON.stringify(sessionData), getExpiry(sessionData));
      callback?.(null);
    })().catch((error) => {
      logError({ message: 'Failed to persist session to database', error, source: 'session-store' });
      callback?.(error);
    });
  }

  destroy(sessionId: string, callback?: StoreCallback): void {
    void (async () => {
      await deleteSession(sessionId);
      callback?.(null);
    })().catch((error) => {
      logError({ message: 'Failed to delete session from database', error, source: 'session-store' });
      callback?.(error);
    });
  }

  touch(sessionId: string, sessionData: SessionData, callback?: StoreCallback): void {
    void (async () => {
      await updateSessionExpiry(sessionId, getExpiry(sessionData));
      callback?.(null);
    })().catch((error) => {
      logError({ message: 'Failed to update session expiry in database', error, source: 'session-store' });
      callback?.(error);
    });
  }
}
