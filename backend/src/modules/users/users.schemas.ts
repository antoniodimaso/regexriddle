import { z } from 'zod';
import { usernameSchema } from '../../shared/validation/user.js';

export const updateProfileSchema = z.object({
  username: usernameSchema.optional()
});

export const profileUsernameParamSchema = z.object({
  username: usernameSchema
});
