import {
  createChallengeForAuthor,
  deleteChallengeForAuthor,
  getChallengeWithControlsForAttempt,
  getVisibleChallenge,
  listVisibleChallenges
} from './challenges.service.js';

export type CreatedChallengeRecord = Awaited<ReturnType<typeof createChallengeForAuthor>>['data'];
export type DeletedChallengeRecord = Awaited<ReturnType<typeof deleteChallengeForAuthor>>['data'];
export type VisibleChallengeRecord = Awaited<ReturnType<typeof getVisibleChallenge>>;
export type VisibleChallengeListRecord = Awaited<ReturnType<typeof listVisibleChallenges>>['items'][number];
export type ChallengeForAttemptRecord = NonNullable<Awaited<ReturnType<typeof getChallengeWithControlsForAttempt>>>;

export const challengesPublicApi = {
  createChallengeForAuthor,
  deleteChallengeForAuthor,
  getChallengeWithControlsForAttempt,
  getVisibleChallenge,
  listVisibleChallenges
};
