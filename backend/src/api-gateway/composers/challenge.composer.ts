import { attemptsPublicApi } from '../../modules/attempts/attempts.public.js';
import { challengesPublicApi, type VisibleChallengeListRecord } from '../../modules/challenges/challenges.public.js';
import { toChallengeDetailDto, toChallengeListItemDto } from '../dto/challenge.dto.js';

export async function buildChallengeListDto(currentUserId?: string) {
  const challenges = await challengesPublicApi.listVisibleChallenges();
  const challengeIds = challenges.map((challenge: VisibleChallengeListRecord) => challenge.id);

  const [attemptCounts, solvedChallengeIds] = await Promise.all([
    attemptsPublicApi.getAttemptCountsByChallengeIds(challengeIds),
    currentUserId
      ? attemptsPublicApi.getSolvedChallengeIdsForUser(currentUserId, challengeIds)
      : Promise.resolve(new Set<string>())
  ]);

  return challenges.map((challenge: VisibleChallengeListRecord) =>
    toChallengeListItemDto(challenge, {
      attemptsCount: attemptCounts.get(challenge.id) ?? 0,
      solvedByMe: solvedChallengeIds.has(challenge.id)
    })
  );
}

export async function buildChallengeDetailDto(challengeId: string, currentUserId?: string) {
  const challenge = await challengesPublicApi.getVisibleChallenge(challengeId);

  const [attemptCounts, myAttempts] = await Promise.all([
    attemptsPublicApi.getAttemptCountsByChallengeIds([challengeId]),
    currentUserId
      ? attemptsPublicApi.getAttemptHistoryForUserChallenge(currentUserId, challengeId)
      : Promise.resolve([])
  ]);

  return toChallengeDetailDto(challenge, {
    attemptsCount: attemptCounts.get(challengeId) ?? 0,
    myAttempts
  });
}
