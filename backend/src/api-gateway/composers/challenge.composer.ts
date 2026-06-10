import { attemptsPublicApi, type UserChallengeAttemptRecord } from '../../modules/attempts/attempts.public.js';
import { challengesPublicApi, type VisibleChallengeListRecord } from '../../modules/challenges/challenges.public.js';
import { toChallengeDetailDto, toChallengeListItemDto } from '../dto/challenge.dto.js';

export type ChallengeListOptions = {
  q?: string;
  page: number;
  size: number;
};

export async function buildChallengeListDto(currentUserId: string | undefined, options: ChallengeListOptions) {
  const page = await challengesPublicApi.listVisibleChallenges(options);
  const challengeIds = page.items.map((challenge: VisibleChallengeListRecord) => challenge.id);

  const [attemptCounts, solvedChallengeIds] = await Promise.all([
    attemptsPublicApi.getAttemptCountsByChallengeIds(challengeIds),
    currentUserId
      ? attemptsPublicApi.getSolvedChallengeIdsForUser(currentUserId, challengeIds)
      : Promise.resolve(new Set<string>())
  ]);

  return {
    challenges: page.items.map((challenge: VisibleChallengeListRecord) =>
      toChallengeListItemDto(challenge, {
        attemptsCount: attemptCounts.get(challenge.id) ?? 0,
        solvedByMe: solvedChallengeIds.has(challenge.id)
      })
    ),
    pagination: {
      page: page.page,
      size: page.size,
      total: page.total,
      totalPages: page.totalPages
    }
  };
}

export async function buildChallengeDetailDto(challengeId: string, currentUserId?: string) {
  const challenge = await challengesPublicApi.getVisibleChallenge(challengeId);

  const [attemptCounts, myAttempts] = await Promise.all([
    attemptsPublicApi.getAttemptCountsByChallengeIds([challengeId]),
    currentUserId
      ? attemptsPublicApi.getAttemptHistoryForUserChallenge(currentUserId, challengeId)
      : Promise.resolve([] as UserChallengeAttemptRecord[])
  ]);

  const playState = attemptsPublicApi.buildChallengePlayState({
    attemptsUsed: myAttempts.length,
    solvedByMe: myAttempts.some((attempt: UserChallengeAttemptRecord) => attempt.isSolved),
    isCreator: currentUserId === challenge.author.id
  });

  return toChallengeDetailDto(challenge, {
    attemptsCount: attemptCounts.get(challengeId) ?? 0,
    myAttempts,
    playState
  });
}
