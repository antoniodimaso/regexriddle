import { ApiError } from '../utils/apiError.js';
import { findPublishedChallengeWithControls } from '../repositories/challengeRepository.js';
import {
  createAttempt as createAttemptRecord,
  findAttemptsForChallengeAndUser,
  findSolvedAttempt
} from '../repositories/attemptRepository.js';
import { evaluateAttempt } from './regexEngine.js';

export async function submitAttempt(
  userId: string,
  challengeId: string,
  input: { proposedPattern: string; flags: string }
) {
  const challenge = await findPublishedChallengeWithControls(challengeId);

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  if (challenge.authorId === userId) {
    throw new ApiError(403, 'Authors cannot solve their own challenges');
  }

  const alreadySolved = await findSolvedAttempt(challengeId, userId);

  if (alreadySolved) {
    throw new ApiError(409, 'Challenge already solved by this user');
  }

  const evaluation = await evaluateAttempt(
    input.proposedPattern,
    input.flags,
    challenge.controlStrings.map((controlString) => ({
      value: controlString.value,
      expectedMatch: controlString.expectedMatch
    }))
  );

  return createAttemptRecord({
    challengeId,
    userId,
    proposedPattern: input.proposedPattern,
    flags: input.flags,
    evaluation
  });
}

export async function getAttemptsForUserAndChallenge(userId: string, challengeId: string) {
  return findAttemptsForChallengeAndUser(challengeId, userId);
}
