import { commandSucceeded } from '../../shared/application/commandResult.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { challengesPublicApi } from '../challenges/challenges.public.js';
import { evaluateAttempt } from '../regex/regex.public.js';
import {
  countAttemptsByChallengeIds,
  createAttempt as createAttemptRecord,
  findAttemptsForChallengeAndUser,
  findSolvedAttempt,
  findSolvedChallengeIdsForUser
} from './attempts.repository.js';
import { ATTEMPT_SUBMITTED } from './attempts.events.js';

export async function submitAttempt(
  userId: string,
  challengeId: string,
  input: { proposedPattern: string; flags: string }
) {
  const challenge = await challengesPublicApi.getChallengeWithControlsForAttempt(challengeId);

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found', 'CHALLENGE_NOT_FOUND');
  }

  if (challenge.authorId === userId) {
    throw new ApiError(403, 'Authors cannot solve their own challenges', 'CANNOT_SOLVE_OWN_CHALLENGE');
  }

  const alreadySolved = await findSolvedAttempt(challengeId, userId);

  if (alreadySolved) {
    throw new ApiError(409, 'Challenge already solved by this user', 'CHALLENGE_ALREADY_SOLVED');
  }

  const evaluation = await evaluateAttempt(
    input.proposedPattern,
    input.flags,
    challenge.controlStrings.map((controlString: { value: string; expectedMatch: boolean }) => ({
      value: controlString.value,
      expectedMatch: controlString.expectedMatch
    }))
  );

  const attempt = await createAttemptRecord({
    challengeId,
    userId,
    proposedPattern: input.proposedPattern,
    flags: input.flags,
    evaluation
  });

  return commandSucceeded(attempt, [
    {
      type: ATTEMPT_SUBMITTED,
      payload: {
        attemptId: attempt.id,
        userId,
        challengeId,
        isSolved: attempt.isSolved,
        positiveMatchedCount: attempt.positiveMatchedCount,
        negativeCorrectCount: attempt.negativeCorrectCount,
        totalPositive: attempt.totalPositive,
        totalNegative: attempt.totalNegative
      }
    }
  ]);
}

export async function getAttemptHistoryForUserChallenge(userId: string, challengeId: string) {
  return findAttemptsForChallengeAndUser(challengeId, userId);
}

export async function getAttemptCountsByChallengeIds(challengeIds: string[]) {
  return countAttemptsByChallengeIds(challengeIds);
}

export async function getSolvedChallengeIdsForUser(userId: string, challengeIds: string[]) {
  return findSolvedChallengeIdsForUser(userId, challengeIds);
}
