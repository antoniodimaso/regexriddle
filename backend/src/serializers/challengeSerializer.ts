export type ChallengeListItemForSerialization = {
  id: string;
  title: string;
  description: string | null;
  positiveExample: string;
  negativeExample: string;
  createdAt: Date;
  author: { id: string; username: string; avatarUrl: string | null };
  _count: { attempts: number };
};

export type AttemptForSerialization = {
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

export function toChallengeListItem(challenge: ChallengeListItemForSerialization) {
  return {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    positiveExample: challenge.positiveExample,
    negativeExample: challenge.negativeExample,
    createdAt: challenge.createdAt,
    author: challenge.author,
    attemptsCount: challenge._count.attempts
  };
}

export function toAttemptResult(attempt: AttemptForSerialization) {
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

export function toChallengeDetail(
  challenge: ChallengeListItemForSerialization & { attempts: AttemptForSerialization[] }
) {
  return {
    ...toChallengeListItem(challenge),
    myAttempts: challenge.attempts.map(toAttemptResult)
  };
}
