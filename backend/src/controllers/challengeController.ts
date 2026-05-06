import type { Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';
import { idParamSchema } from '../validators/common.js';
import { createAttemptSchema, createChallengeSchema } from '../validators/challengeSchemas.js';
import { createChallengeForAuthor, getVisibleChallenge, listVisibleChallenges } from '../services/challengeService.js';
import { getAttemptsForUserAndChallenge, submitAttempt } from '../services/attemptService.js';
import { toAttemptResult, toChallengeDetail, toChallengeListItem } from '../serializers/challengeSerializer.js';

function assertAuthenticatedUser(req: Request): string {
  if (!req.session.userId) {
    throw new ApiError(401, 'Authentication required');
  }

  return req.session.userId;
}

export async function createChallenge(req: Request, res: Response) {
  const authorId = assertAuthenticatedUser(req);
  const input = createChallengeSchema.parse(req.body);
  const challenge = await createChallengeForAuthor(authorId, input);

  res.status(201).json({ challenge: toChallengeListItem(challenge) });
}

export async function listChallenges(req: Request, res: Response) {
  const userId = req.session.userId;
  const challenges = await listVisibleChallenges(userId);

  res.json({
    challenges: challenges.map((challenge) => ({
      ...toChallengeListItem(challenge),
      solvedByMe: challenge.attempts.length > 0
    }))
  });
}

export async function getChallenge(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const userId = req.session.userId;
  const challenge = await getVisibleChallenge(id, userId);

  res.json({ challenge: toChallengeDetail(challenge) });
}

export async function createAttempt(req: Request, res: Response) {
  const userId = assertAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);
  const input = createAttemptSchema.parse(req.body);
  const attempt = await submitAttempt(userId, id, input);

  res.status(201).json({ attempt: toAttemptResult(attempt) });
}

export async function getMyAttemptsForChallenge(req: Request, res: Response) {
  const userId = assertAuthenticatedUser(req);
  const { id } = idParamSchema.parse(req.params);
  const attempts = await getAttemptsForUserAndChallenge(userId, id);

  res.json({ attempts: attempts.map(toAttemptResult) });
}
