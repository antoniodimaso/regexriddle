import { logError } from '../../shared/logging/logger.js';

export type AppEvent<TPayload = unknown, TContext = unknown> = {
  type: string;
  payload: TPayload;
  context?: TContext;
};

type EventHandler<TPayload, TContext> = (event: AppEvent<TPayload, TContext>) => void | Promise<void>;

class InProcessEventBus {
  private readonly handlers = new Map<string, Set<EventHandler<unknown, unknown>>>();

  subscribe<TPayload = unknown, TContext = unknown>(
    type: string,
    handler: EventHandler<TPayload, TContext>
  ): () => void {
    const handlersForType = this.handlers.get(type) ?? new Set<EventHandler<unknown, unknown>>();
    handlersForType.add(handler as EventHandler<unknown, unknown>);
    this.handlers.set(type, handlersForType);

    return () => {
      handlersForType.delete(handler as EventHandler<unknown, unknown>);
      if (handlersForType.size === 0) {
        this.handlers.delete(type);
      }
    };
  }

  publish<TPayload = unknown, TContext = unknown>(event: AppEvent<TPayload, TContext>): void {
    const handlersForType = this.handlers.get(event.type);
    if (!handlersForType || handlersForType.size === 0) return;

    for (const handler of handlersForType) {
      void Promise.resolve(handler(event as AppEvent<unknown, unknown>)).catch((error) => {
        logError({
          message: 'Application event handler failed',
          error,
          source: 'event-bus',
          metadata: { eventType: event.type }
        });
      });
    }
  }
}

export const eventBus = new InProcessEventBus();
