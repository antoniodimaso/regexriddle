export type AttemptDtoSource = {
  id: string;
  proposedPattern: string;
  flags: string;
  positiveMatchedCount: number;
  negativeCorrectCount: number;
  totalPositive: number;
  totalNegative: number;
  isSolved: boolean;
  createdAt: Date;
};

export function toAttemptDto(attempt: AttemptDtoSource) {
  return {
    id: attempt.id,
    proposedPattern: attempt.proposedPattern,
    flags: attempt.flags,
    positiveMatchedCount: attempt.positiveMatchedCount,
    negativeCorrectCount: attempt.negativeCorrectCount,
    totalPositive: attempt.totalPositive,
    totalNegative: attempt.totalNegative,
    isSolved: attempt.isSolved,
    createdAt: attempt.createdAt
  };
}
