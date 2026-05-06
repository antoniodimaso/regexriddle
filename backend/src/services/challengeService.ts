import { ApiError } from '../utils/apiError.js';
import {
  createChallenge as createChallengeRecord,
  findPublishedChallengeDetail,
  findPublishedChallengesForUser
} from '../repositories/challengeRepository.js';
import { assertChallengeConsistency } from './regexEngine.js';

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
    throw new ApiError(400, 'At least one positive and one negative control string are required');
  }

  await assertChallengeConsistency(input);

  return createChallengeRecord({ authorId, ...input });
}

export async function listVisibleChallenges(userId?: string) {
  return findPublishedChallengesForUser(userId);
}

export async function getVisibleChallenge(id: string, userId?: string) {
  const challenge = await findPublishedChallengeDetail(id, userId);

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  return challenge;
}
