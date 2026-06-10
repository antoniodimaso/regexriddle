import type { PublicUser } from "./auth";

export type ChallengePlayState = {
  canAttempt: boolean;
  attemptsUsed: number;
  attemptsLimit: number;
  attemptsRemaining: number;
  solvedByMe: boolean;
  isCreator: boolean;
  blockReason?: "CREATOR" | "SOLVED" | "ATTEMPTS_EXHAUSTED" | null;
};

export type Challenge = {
  id: string;
  title: string;
  description?: string | null;
  positiveExample: string;
  negativeExample: string;
  author?: PublicUser | null;
  createdAt?: string;
  solvedByMe?: boolean;
  attemptsCount?: number;
  playState?: ChallengePlayState;
  myAttempts?: Attempt[];
};

export type ChallengePagination = {
  page: number;
  size: number;
  total: number;
  totalPages: number;
};

export type ChallengeListResponse = {
  challenges: Challenge[];
  pagination: ChallengePagination;
};

export type CreateChallengePayload = {
  title: string;
  description?: string;
  secretPattern: string;
  flags?: string;
  positiveExample: string;
  negativeExample: string;
  positiveControls: string[];
  negativeControls: string[];
};

export type AttemptPayload = {
  proposedPattern: string;
  flags?: string;
};

export type Attempt = {
  id?: string;
  proposedPattern: string;
  flags?: string | null;
  positiveMatchedCount: number;
  negativeCorrectCount: number;
  totalPositive: number;
  totalNegative: number;
  isSolved: boolean;
  createdAt?: string;
};

export type AttemptResponse = {
  attempt: Attempt;
  playState: ChallengePlayState;
};
