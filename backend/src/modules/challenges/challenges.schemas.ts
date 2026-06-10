import { z } from 'zod';
import {
  MAX_CHALLENGE_DESCRIPTION_LENGTH,
  MAX_CHALLENGE_TITLE_LENGTH,
  MAX_CONTROL_STRING_LENGTH,
  MAX_NEGATIVE_CONTROLS,
  MAX_PATTERN_LENGTH,
  MAX_POSITIVE_CONTROLS
} from '../../config/limits.js';
import { regexFlagsSchema } from '../../shared/validation/common.js';

const controlStringSchema = z.string().max(MAX_CONTROL_STRING_LENGTH);

export const createChallengeSchema = z.object({
  title: z.string().trim().min(3).max(MAX_CHALLENGE_TITLE_LENGTH),
  description: z.string().trim().max(MAX_CHALLENGE_DESCRIPTION_LENGTH).optional(),
  secretPattern: z.string().min(1).max(MAX_PATTERN_LENGTH),
  flags: regexFlagsSchema,
  positiveExample: z.string().max(MAX_CONTROL_STRING_LENGTH),
  negativeExample: z.string().max(MAX_CONTROL_STRING_LENGTH),
  positiveControls: z.array(controlStringSchema).max(MAX_POSITIVE_CONTROLS).default([]),
  negativeControls: z.array(controlStringSchema).max(MAX_NEGATIVE_CONTROLS).default([])
});

export const listChallengesQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce.number().int().min(1).max(50).default(12)
});
