import type { PublicUser } from "./auth";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export type Challenge = {
  id: string;
  title: string;
  description?: string | null;
  positiveExample: string;
  negativeExample: string;
  flags?: string | null;
  difficulty?: Difficulty | string | null;
  author?: PublicUser | null;
  authorUsername?: string | null;
  createdAt?: string;
  updatedAt?: string;
  solvedByMe?: boolean;
  isSolvedByCurrentUser?: boolean;
  attemptsCount?: number;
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
};
