import { z } from 'zod';
import { regexFlagsSchema } from './common.js';

const controlStringSchema = z.string().max(200);

export const createChallengeSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
  secretPattern: z.string().min(1).max(120),
  flags: regexFlagsSchema,
  positiveExample: z.string().max(200),
  negativeExample: z.string().max(200),
  positiveControls: z.array(controlStringSchema).max(10).default([]),
  negativeControls: z.array(controlStringSchema).max(10).default([])
});

export const createAttemptSchema = z.object({
  proposedPattern: z.string().min(1).max(120),
  flags: regexFlagsSchema
});
