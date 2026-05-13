import type { Request } from 'express';
import { eventBus, type AppEvent } from '../infrastructure/events/eventBus.js';
import { buildAuditRequestContext } from './requestContext.js';

export function publishCommandEvents(req: Request, userId: string | null | undefined, events: AppEvent[]): void {
  if (events.length === 0) return;

  const requestContext = buildAuditRequestContext(req, userId);

  for (const event of events) {
    eventBus.publish({
      ...event,
      context: event.context ?? requestContext
    });
  }
}
