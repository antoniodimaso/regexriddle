export const ATTEMPT_SUBMITTED = 'attempt.submitted';

export type AttemptSubmittedPayload = {
  attemptId: string;
  userId: string;
  challengeId: string;
  isSolved: boolean;
  positiveMatchedCount: number;
  negativeCorrectCount: number;
  totalPositive: number;
  totalNegative: number;
};
