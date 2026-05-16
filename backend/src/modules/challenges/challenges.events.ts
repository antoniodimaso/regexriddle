export const CHALLENGE_CREATED = 'challenge.created';
export const CHALLENGE_DELETED = 'challenge.deleted';

export type ChallengeCreatedPayload = {
  challengeId: string;
  authorId: string;
  title: string;
  positiveControlsCount: number;
  negativeControlsCount: number;
};

export type ChallengeDeletedPayload = {
  challengeId: string;
  authorId: string;
  title: string;
};
