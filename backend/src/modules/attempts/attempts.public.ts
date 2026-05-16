import {
  buildChallengePlayState,
  getAttemptCountsByChallengeIds,
  getAttemptHistoryForUserChallenge,
  getSolvedChallengeIdsForUser,
  submitAttempt,
  type ChallengePlayState
} from './attempts.service.js';

export type SubmittedAttemptRecord = Awaited<ReturnType<typeof submitAttempt>>['data'];
export type UserChallengeAttemptRecord = Awaited<ReturnType<typeof getAttemptHistoryForUserChallenge>>[number];
export type ChallengePlayStateRecord = ChallengePlayState;

export const attemptsPublicApi = {
  submitAttempt,
  buildChallengePlayState,
  getAttemptHistoryForUserChallenge,
  getAttemptCountsByChallengeIds,
  getSolvedChallengeIdsForUser
};
