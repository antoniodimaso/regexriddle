import { z } from 'zod';
import { ALLOWED_REGEX_FLAGS } from '../../config/limits.js';

export const idParamSchema = z.object({
  id: z.string().min(1)
});

export const regexFlagsSchema = z
  .string()
  .max(3)
  .default('')
  .transform((value) => Array.from(new Set(value.split(''))).join(''))
  .refine((value) => ALLOWED_REGEX_FLAGS.test(value), {
    message: 'Only i, m, u regex flags are allowed'
  });
