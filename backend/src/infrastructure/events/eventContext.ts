export type EventActorType = 'anonymous' | 'user' | 'system';

export type RequestEventContext = {
  userId?: string | null;
  actorType?: EventActorType;
  requestId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  method?: string | null;
  path?: string | null;
};
