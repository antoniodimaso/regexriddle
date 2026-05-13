import {
  getAttemptCountsByChallengeIds,
  getAttemptHistoryForUserChallenge,
  getSolvedChallengeIdsForUser,
  submitAttempt
} from './attempts.service.js';

export type SubmittedAttemptRecord = Awaited<ReturnType<typeof submitAttempt>>['data'];
export type UserChallengeAttemptRecord = Awaited<ReturnType<typeof getAttemptHistoryForUserChallenge>>[number];

export const attemptsPublicApi = {
  submitAttempt,
  getAttemptHistoryForUserChallenge,
  getAttemptCountsByChallengeIds,
  getSolvedChallengeIdsForUser
};
