import { MAX_ATTEMPTS_PER_CHALLENGE } from '../../config/limits.js';
import { commandSucceeded } from '../../shared/application/commandResult.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { challengesPublicApi } from '../challenges/challenges.public.js';
import { evaluateAttempt } from '../regex/regex.public.js';
import {
  countAttemptsByChallengeIds,
  countAttemptsForChallengeAndUser,
  createAttempt as createAttemptRecord,
  findAttemptsForChallengeAndUser,
  findSolvedAttempt,
  findSolvedChallengeIdsForUser
} from './attempts.repository.js';
import { ATTEMPT_SUBMITTED } from './attempts.events.js';

export type AttemptBlockReason = 'CREATOR' | 'SOLVED' | 'ATTEMPTS_EXHAUSTED';

export type ChallengePlayState = {
  canAttempt: boolean;
  attemptsUsed: number;
  attemptsLimit: number;
  attemptsRemaining: number;
  solvedByMe: boolean;
  isCreator: boolean;
  blockReason?: AttemptBlockReason;
};

export function buildChallengePlayState(input: {
  attemptsUsed: number;
  solvedByMe: boolean;
  isCreator: boolean;
}): ChallengePlayState {
  const attemptsRemaining = Math.max(MAX_ATTEMPTS_PER_CHALLENGE - input.attemptsUsed, 0);

  let blockReason: AttemptBlockReason | undefined;
  if (input.isCreator) {
    blockReason = 'CREATOR';
  } else if (input.solvedByMe) {
    blockReason = 'SOLVED';
  } else if (attemptsRemaining === 0) {
    blockReason = 'ATTEMPTS_EXHAUSTED';
  }

  return {
    canAttempt: blockReason === undefined,
    attemptsUsed: input.attemptsUsed,
    attemptsLimit: MAX_ATTEMPTS_PER_CHALLENGE,
    attemptsRemaining,
    solvedByMe: input.solvedByMe,
    isCreator: input.isCreator,
    ...(blockReason ? { blockReason } : {})
  };
}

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
    throw new ApiError(403, 'You cannot solve your own riddle.', 'CANNOT_SOLVE_OWN_CHALLENGE');
  }

  const alreadySolved = await findSolvedAttempt(challengeId, userId);

  if (alreadySolved) {
    throw new ApiError(409, 'You already solved this riddle.', 'CHALLENGE_ALREADY_SOLVED');
  }

  const attemptsUsedBeforeSubmit = await countAttemptsForChallengeAndUser(challengeId, userId);

  if (attemptsUsedBeforeSubmit >= MAX_ATTEMPTS_PER_CHALLENGE) {
    throw new ApiError(409, 'Game over! You have run out of attempts.', 'ATTEMPT_LIMIT_REACHED', {
      limit: MAX_ATTEMPTS_PER_CHALLENGE,
      used: attemptsUsedBeforeSubmit
    });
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

  const playState = buildChallengePlayState({
    attemptsUsed: attemptsUsedBeforeSubmit + 1,
    solvedByMe: attempt.isSolved,
    isCreator: false
  });

  return commandSucceeded(
    { attempt, playState },
    [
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
    ]
  );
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
