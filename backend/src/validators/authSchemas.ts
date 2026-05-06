import { z } from 'zod';
import { MAX_AVATAR_URL_LENGTH } from '../config/limits.js';

const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z0-9_]+$/, 'Username may contain only letters, numbers and underscores');

const passwordSchema = z.string().min(8).max(128);

export const registerSchema = z.object({
  username: usernameSchema,
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: passwordSchema
});

export const loginSchema = z.object({
  emailOrUsername: z.string().trim().min(1).max(255),
  password: passwordSchema
});

export const updateProfileSchema = z.object({
  username: usernameSchema.optional(),
  avatarUrl: z.string().trim().url().max(MAX_AVATAR_URL_LENGTH).nullable().optional()
});
