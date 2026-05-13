import {
  createChallengeForAuthor,
  getChallengeWithControlsForAttempt,
  getVisibleChallenge,
  listVisibleChallenges
} from './challenges.service.js';

export type CreatedChallengeRecord = Awaited<ReturnType<typeof createChallengeForAuthor>>['data'];
export type VisibleChallengeRecord = Awaited<ReturnType<typeof getVisibleChallenge>>;
export type VisibleChallengeListRecord = Awaited<ReturnType<typeof listVisibleChallenges>>[number];
export type ChallengeForAttemptRecord = NonNullable<Awaited<ReturnType<typeof getChallengeWithControlsForAttempt>>>;

export const challengesPublicApi = {
  createChallengeForAuthor,
  getChallengeWithControlsForAttempt,
  getVisibleChallenge,
  listVisibleChallenges
};
