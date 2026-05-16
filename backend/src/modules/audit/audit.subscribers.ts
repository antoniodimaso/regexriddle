import { eventBus } from '../../infrastructure/events/eventBus.js';
import type { RequestEventContext } from '../../infrastructure/events/eventContext.js';
import {
  AUTH_LOGGED_IN,
  AUTH_LOGGED_OUT,
  AUTH_REGISTERED,
  type AuthLoggedInPayload,
  type AuthLoggedOutPayload,
  type AuthRegisteredPayload
} from '../auth/auth.events.js';
import {
  ATTEMPT_SUBMITTED,
  type AttemptSubmittedPayload
} from '../attempts/attempts.events.js';
import {
  CHALLENGE_CREATED,
  CHALLENGE_DELETED,
  type ChallengeCreatedPayload,
  type ChallengeDeletedPayload
} from '../challenges/challenges.events.js';
import {
  USER_AVATAR_UPLOADED,
  USER_PROFILE_UPDATED,
  type UserAvatarUploadedPayload,
  type UserProfileUpdatedPayload
} from '../users/users.events.js';
import { AUDIT_LOG_REQUESTED, type AuditLogRequestedEvent } from './audit.public.js';
import { recordAuditEvent } from './audit.service.js';

let registered = false;

export function registerAuditEventHandlers(): void {
  if (registered) return;
  registered = true;

  eventBus.subscribe<AuditLogRequestedEvent['payload']>(AUDIT_LOG_REQUESTED, (event) => recordAuditEvent(event.payload));

  eventBus.subscribe<AuthRegisteredPayload, RequestEventContext>(AUTH_REGISTERED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'AUTH_REGISTER',
      outcome: 'success',
      entityType: 'user',
      entityId: event.payload.userId,
      statusCode: 201,
      metadata: { username: event.payload.username }
    })
  );

  eventBus.subscribe<AuthLoggedInPayload, RequestEventContext>(AUTH_LOGGED_IN, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'AUTH_LOGIN',
      outcome: 'success',
      entityType: 'user',
      entityId: event.payload.userId,
      metadata: { username: event.payload.username }
    })
  );

  eventBus.subscribe<AuthLoggedOutPayload, RequestEventContext>(AUTH_LOGGED_OUT, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'AUTH_LOGOUT',
      actorType: event.payload.userId ? 'user' : 'anonymous',
      outcome: 'success',
      entityType: 'user',
      entityId: event.payload.userId,
      statusCode: 204
    })
  );

  eventBus.subscribe<UserProfileUpdatedPayload, RequestEventContext>(USER_PROFILE_UPDATED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'USER_PROFILE_UPDATE',
      outcome: 'success',
      entityType: 'user',
      entityId: event.payload.userId,
      metadata: { usernameChanged: event.payload.usernameChanged }
    })
  );

  eventBus.subscribe<UserAvatarUploadedPayload, RequestEventContext>(USER_AVATAR_UPLOADED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'USER_AVATAR_UPLOAD',
      outcome: 'success',
      entityType: 'user',
      entityId: event.payload.userId,
      metadata: {
        avatarUrl: event.payload.avatarUrl,
        declaredMimeType: event.payload.declaredMimeType,
        sizeBytes: event.payload.sizeBytes
      }
    })
  );

  eventBus.subscribe<ChallengeCreatedPayload, RequestEventContext>(CHALLENGE_CREATED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.authorId,
      action: 'CHALLENGE_CREATE',
      outcome: 'success',
      entityType: 'challenge',
      entityId: event.payload.challengeId,
      statusCode: 201,
      metadata: {
        title: event.payload.title,
        positiveControlsCount: event.payload.positiveControlsCount,
        negativeControlsCount: event.payload.negativeControlsCount
      }
    })
  );

  eventBus.subscribe<ChallengeDeletedPayload, RequestEventContext>(CHALLENGE_DELETED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.authorId,
      action: 'CHALLENGE_DELETE',
      outcome: 'success',
      entityType: 'challenge',
      entityId: event.payload.challengeId,
      statusCode: 204,
      metadata: { title: event.payload.title }
    })
  );

  eventBus.subscribe<AttemptSubmittedPayload, RequestEventContext>(ATTEMPT_SUBMITTED, (event) =>
    recordAuditEvent({
      requestContext: event.context,
      userId: event.payload.userId,
      action: 'ATTEMPT_SUBMIT',
      outcome: 'success',
      entityType: 'attempt',
      entityId: event.payload.attemptId,
      statusCode: 201,
      metadata: {
        challengeId: event.payload.challengeId,
        isSolved: event.payload.isSolved,
        positiveMatchedCount: event.payload.positiveMatchedCount,
        negativeCorrectCount: event.payload.negativeCorrectCount,
        totalPositive: event.payload.totalPositive,
        totalNegative: event.payload.totalNegative
      }
    })
  );
}
