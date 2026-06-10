import { MAX_CHALLENGE_CREATIONS_PER_DAY } from '../../config/limits.js';
import { commandSucceeded } from '../../shared/application/commandResult.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { assertChallengeConsistency } from '../regex/regex.public.js';
import {
  countChallengeCreationsForAuthorDay,
  createChallenge as createChallengeRecord,
  deleteChallengeById,
  findChallengeForDeletion,
  findPublishedChallengeDetail,
  findPublishedChallenges,
  findPublishedChallengeWithControls,
  type ChallengeListFilters
} from './challenges.repository.js';
import { CHALLENGE_CREATED, CHALLENGE_DELETED } from './challenges.events.js';

function hasDuplicates(values: string[]): boolean {
  return new Set(values).size !== values.length;
}

function hasOverlap(leftValues: string[], rightValues: string[]): boolean {
  const leftSet = new Set(leftValues);
  return rightValues.some((value) => leftSet.has(value));
}

function assertUniqueControlStrings(input: { positiveControls: string[]; negativeControls: string[] }) {
  if (
    hasDuplicates(input.positiveControls) ||
    hasDuplicates(input.negativeControls) ||
    hasOverlap(input.positiveControls, input.negativeControls)
  ) {
    throw new ApiError(
      400,
      'Control strings must be unique and cannot appear in both positive and negative controls',
      'REGEX_VALIDATION_ERROR'
    );
  }
}

function getQuotaDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

async function getAvailableChallengeCreationSlot(authorId: string, dayKey: string) {
  const creationsToday = await countChallengeCreationsForAuthorDay(authorId, dayKey);

  if (creationsToday >= MAX_CHALLENGE_CREATIONS_PER_DAY) {
    throw new ApiError(
      429,
      `You can create up to ${MAX_CHALLENGE_CREATIONS_PER_DAY} riddles per day. Come back tomorrow to publish another one.`,
      'CHALLENGE_DAILY_LIMIT_REACHED',
      {
        limit: MAX_CHALLENGE_CREATIONS_PER_DAY,
        used: creationsToday,
        dayKey
      }
    );
  }

  return creationsToday + 1;
}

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

  assertUniqueControlStrings(input);

  const quotaDayKey = getQuotaDayKey();
  const quotaSlot = await getAvailableChallengeCreationSlot(authorId, quotaDayKey);
  await assertChallengeConsistency(input);

  const challenge = await createChallengeRecord({ authorId, quotaDayKey, quotaSlot, ...input });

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

export async function deleteChallengeForAuthor(authorId: string, challengeId: string) {
  const challenge = await findChallengeForDeletion(challengeId);

  if (!challenge) {
    throw new ApiError(404, 'Challenge not found', 'CHALLENGE_NOT_FOUND');
  }

  if (challenge.authorId !== authorId) {
    throw new ApiError(403, 'Only the author can delete this riddle', 'CHALLENGE_DELETE_FORBIDDEN');
  }

  await deleteChallengeById(challengeId);

  return commandSucceeded(
    { id: challenge.id, title: challenge.title, authorId },
    [
      {
        type: CHALLENGE_DELETED,
        payload: {
          challengeId: challenge.id,
          authorId,
          title: challenge.title
        }
      }
    ]
  );
}

export async function listVisibleChallenges(filters: ChallengeListFilters) {
  return findPublishedChallenges(filters);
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
