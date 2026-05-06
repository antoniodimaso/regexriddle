import { Router } from 'express';
import { updateProfile, uploadAvatar } from '../controllers/authController.js';
import { getMyStats } from '../controllers/leaderboardController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { avatarUpload } from '../middlewares/avatarUpload.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const userRoutes = Router();

userRoutes.get('/me/stats', requireAuth, asyncHandler(getMyStats));
userRoutes.patch('/me', requireAuth, asyncHandler(updateProfile));
userRoutes.post('/me/avatar', requireAuth, avatarUpload.single('avatar'), asyncHandler(uploadAvatar));
