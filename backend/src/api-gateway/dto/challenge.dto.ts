import type { ChallengePlayStateRecord } from '../../modules/attempts/attempts.public.js';
import { toAttemptDto, type AttemptDtoSource } from './attempt.dto.js';

export type ChallengeDtoSource = {
  id: string;
  title: string;
  description: string | null;
  positiveExample: string;
  negativeExample: string;
  createdAt: Date;
  author: { id: string; username: string; avatarUrl: string | null };
};

export function toChallengePlayStateDto(playState: ChallengePlayStateRecord) {
  return {
    canAttempt: playState.canAttempt,
    attemptsUsed: playState.attemptsUsed,
    attemptsLimit: playState.attemptsLimit,
    attemptsRemaining: playState.attemptsRemaining,
    solvedByMe: playState.solvedByMe,
    isCreator: playState.isCreator,
    blockReason: playState.blockReason ?? null
  };
}

export function toChallengeListItemDto(
  challenge: ChallengeDtoSource,
  options: { attemptsCount: number; solvedByMe?: boolean }
) {
  return {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    positiveExample: challenge.positiveExample,
    negativeExample: challenge.negativeExample,
    createdAt: challenge.createdAt,
    author: challenge.author,
    attemptsCount: options.attemptsCount,
    solvedByMe: options.solvedByMe ?? false
  };
}

export function toChallengeDetailDto(
  challenge: ChallengeDtoSource,
  options: { attemptsCount: number; myAttempts: AttemptDtoSource[]; playState: ChallengePlayStateRecord }
) {
  return {
    ...toChallengeListItemDto(challenge, {
      attemptsCount: options.attemptsCount,
      solvedByMe: options.playState.solvedByMe
    }),
    playState: toChallengePlayStateDto(options.playState),
    myAttempts: options.myAttempts.map(toAttemptDto)
  };
}
