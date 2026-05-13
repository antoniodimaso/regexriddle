import { eventBus } from '../../infrastructure/events/eventBus.js';
import type { AuditEventInput } from './audit.service.js';

export const AUDIT_LOG_REQUESTED = 'audit.log.requested';

export type AuditLogRequestedEvent = {
  type: typeof AUDIT_LOG_REQUESTED;
  payload: AuditEventInput;
};

export function publishAuditLog(input: AuditEventInput): void {
  eventBus.publish({ type: AUDIT_LOG_REQUESTED, payload: input });
}
