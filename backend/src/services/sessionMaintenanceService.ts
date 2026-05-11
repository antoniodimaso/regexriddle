import { env } from '../config/env.js';
import { deleteExpiredSessions } from '../repositories/sessionRepository.js';
import { auditEvent } from './auditService.js';
import { sessionSecretService } from './sessionSecretService.js';
import { logError } from '../utils/logger.js';

type MaintenanceTimer = ReturnType<typeof setInterval>;

function toMilliseconds(minutes: number): number {
  return minutes * 60 * 1000;
}

async function cleanupExpiredSessions() {
  const deletedCount = await deleteExpiredSessions();

  if (deletedCount > 0) {
    auditEvent({
      action: 'SESSION_CLEANUP',
      actorType: 'system',
      outcome: 'success',
      entityType: 'session',
      metadata: { deletedCount }
    });
  }
}

async function runSessionMaintenance() {
  await Promise.all([
    cleanupExpiredSessions(),
    sessionSecretService.retireExpiredPreviousKeys(),
    sessionSecretService.rotateIfDue()
  ]);
}

export function startSessionMaintenanceJobs(): () => void {
  const timers: MaintenanceTimer[] = [];

  const cleanupTimer = setInterval(() => {
    void cleanupExpiredSessions().catch((error) => {
      logError({ message: 'Failed to clean expired sessions', error, source: 'session-maintenance' });
    });
  }, toMilliseconds(env.sessionCleanupIntervalMinutes));

  const secretRotationTimer = setInterval(() => {
    void runSessionMaintenance().catch((error) => {
      logError({ message: 'Failed to run session secret maintenance', error, source: 'session-maintenance' });
    });
  }, toMilliseconds(env.sessionSecretRotationCheckMinutes));

  timers.push(cleanupTimer, secretRotationTimer);

  void runSessionMaintenance().catch((error) => {
    logError({ message: 'Failed to run initial session maintenance', error, source: 'session-maintenance' });
  });

  return () => {
    for (const timer of timers) {
      clearInterval(timer);
    }
  };
}
