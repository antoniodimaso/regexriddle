import { z } from 'zod';
import { MAX_PATTERN_LENGTH } from '../../config/limits.js';
import { regexFlagsSchema } from '../../shared/validation/common.js';

export const createAttemptSchema = z.object({
  proposedPattern: z.string().min(1).max(MAX_PATTERN_LENGTH),
  flags: regexFlagsSchema
});
