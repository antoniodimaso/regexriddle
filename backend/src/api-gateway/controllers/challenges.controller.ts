import type { Request, Response } from 'express';
import { publishAuditLog } from '../../modules/audit/audit.public.js';
import { challengesPublicApi } from '../../modules/challenges/challenges.public.js';
import { createChallengeSchema, listChallengesQuerySchema } from '../../modules/challenges/challenges.schemas.js';
import { idParamSchema } from '../../shared/validation/common.js';
import { buildChallengeDetailDto, buildChallengeListDto } from '../composers/challenge.composer.js';
import { toChallengeListItemDto } from '../dto/challenge.dto.js';
import { publishCommandEvents } from '../domainEvents.js';
import { getCurrentUserId, requireAuthenticatedUser } from '../requestContext.js';

export async function createChallenge(req: Request, res: Response) {
  const authorId = requireAuthenticatedUser(req);
  const input = createChallengeSchema.parse(req.body);

  try {
    const result = await challengesPublicApi.createChallengeForAuthor(authorId, input);

    publishCommandEvents(req, authorId, result.events);

    res.status(201).json({
      challenge: toChallengeListItemDto(result.data, { attemptsCount: 0, solvedByMe: false })
    });
  } catch (error) {
    publishAuditLog({
      req,
      userId: authorId,
      action: 'CHALLENGE_CREATE',
      outcome: 'failure',
      entityType: 'challenge',
      metadata: {
        title: input.title,
        positiveControlsCount: input.positiveControls.length,
        negativeControlsCount: input.negativeControls.length
      }
    });
    throw error;
  }
}

export async function deleteChallenge(req: Request, res: Response) {
  const authorId = requireAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);

  try {
    const result = await challengesPublicApi.deleteChallengeForAuthor(authorId, id);

    publishCommandEvents(req, authorId, result.events);

    res.status(204).send();
  } catch (error) {
    publishAuditLog({
      req,
      userId: authorId,
      action: 'CHALLENGE_DELETE',
      outcome: 'failure',
      entityType: 'challenge',
      entityId: id
    });
    throw error;
  }
}

export async function listChallenges(req: Request, res: Response) {
  const query = listChallengesQuerySchema.parse(req.query);
  const result = await buildChallengeListDto(getCurrentUserId(req), query);
  res.json(result);
}

export async function getChallenge(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const challenge = await buildChallengeDetailDto(id, getCurrentUserId(req));
  res.json({ challenge });
}
