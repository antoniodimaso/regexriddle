import type { Request, Response } from 'express';
import { attemptsPublicApi } from '../../modules/attempts/attempts.public.js';
import { createAttemptSchema } from '../../modules/attempts/attempts.schemas.js';
import { publishAuditLog } from '../../modules/audit/audit.public.js';
import { idParamSchema } from '../../shared/validation/common.js';
import { toAttemptDto } from '../dto/attempt.dto.js';
import { toChallengePlayStateDto } from '../dto/challenge.dto.js';
import { publishCommandEvents } from '../domainEvents.js';
import { requireAuthenticatedUser } from '../requestContext.js';

export async function createAttempt(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);
  const input = createAttemptSchema.parse(req.body);

  try {
    const result = await attemptsPublicApi.submitAttempt(userId, id, input);

    publishCommandEvents(req, userId, result.events);

    res.status(201).json({
      attempt: toAttemptDto(result.data.attempt),
      playState: toChallengePlayStateDto(result.data.playState)
    });
  } catch (error) {
    publishAuditLog({
      req,
      userId,
      action: 'ATTEMPT_SUBMIT',
      outcome: 'failure',
      entityType: 'attempt',
      metadata: { challengeId: id }
    });
    throw error;
  }
}

export async function getMyAttemptsForChallenge(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);
  const attempts = await attemptsPublicApi.getAttemptHistoryForUserChallenge(userId, id);

  res.json({ attempts: attempts.map(toAttemptDto) });
}
