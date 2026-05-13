export const CHALLENGE_CREATED = 'challenge.created';

export type ChallengeCreatedPayload = {
  challengeId: string;
  authorId: string;
  title: string;
  positiveControlsCount: number;
  negativeControlsCount: number;
};
