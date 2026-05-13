import type { AppEvent } from '../../infrastructure/events/eventBus.js';

export type CommandResult<TData> = {
  data: TData;
  events: AppEvent[];
};

export function commandSucceeded<TData>(data: TData, events: AppEvent[] = []): CommandResult<TData> {
  return { data, events };
}
