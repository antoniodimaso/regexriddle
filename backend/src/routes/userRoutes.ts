import { Router } from 'express';
import { updateProfile, uploadAvatar } from '../controllers/authController.js';
import { getMyStats } from '../controllers/leaderboardController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { avatarUpload } from '../middlewares/avatarUpload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { RATE_LIMITS } from '../config/security.js';

export const userRoutes = Router();

userRoutes.get('/me/stats', requireAuth, asyncHandler(getMyStats));
userRoutes.patch('/me', requireAuth, asyncHandler(updateProfile));
userRoutes.post(
  '/me/avatar',
  requireAuth,
  rateLimit(RATE_LIMITS.avatarUpload),
  avatarUpload.single('avatar'),
  asyncHandler(uploadAvatar)
);
