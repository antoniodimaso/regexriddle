import { z } from 'zod';
import { usernameSchema } from '../../shared/validation/user.js';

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
