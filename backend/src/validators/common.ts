import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().min(1)
});

export const regexFlagsSchema = z
  .string()
  .max(3)
  .default('')
  .transform((value) => Array.from(new Set(value.split(''))).join(''))
  .refine((value) => /^[imu]*$/.test(value), {
    message: 'Only i, m, u regex flags are allowed'
  });
