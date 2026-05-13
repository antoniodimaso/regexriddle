import { commandSucceeded } from '../../shared/application/commandResult.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { assertChallengeConsistency } from '../regex/regex.public.js';
import {
  createChallenge as createChallengeRecord,
  findPublishedChallengeDetail,
  findPublishedChallenges,
  findPublishedChallengeWithControls
} from './challenges.repository.js';
import { CHALLENGE_CREATED } from './challenges.events.js';

export async function createChallengeForAuthor(
  authorId: string,
  input: {
    title: string;
    description?: string;
    secretPattern: string;
    flags: string;
    positiveExample: string;
    negativeExample: string;
    positiveControls: string[];
    negativeControls: string[];
  }
) {
  if (input.positiveControls.length === 0 || input.negativeControls.length === 0) {
    throw new ApiError(400, 'At least one positive and one negative control string are required', 'REGEX_VALIDATION_ERROR');
  }

  await assertChallengeConsistency(input);

  const challenge = await createChallengeRecord({ authorId, ...input });

  return commandSucceeded(challenge, [
    {
      type: CHALLENGE_CREATED,
      payload: {
        challengeId: challenge.id,
        authorId,
        title: challenge.title,
        positiveControlsCount: input.positiveControls.length,
        negativeControlsCount: input.negativeControls.length
      }
    }
  ]);
}

export async function listVisibleChallenges() {
  return findPublishedChallenges();
}

export async function getVisibleChallenge(id: string) {
  const challenge = await findPublishedChallengeDetail(id);

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found', 'CHALLENGE_NOT_FOUND');
  }

  return challenge;
}

export async function getChallengeWithControlsForAttempt(challengeId: string) {
  return findPublishedChallengeWithControls(challengeId);
}
