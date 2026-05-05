import { Router } from 'express';
import { updateProfile } from '../controllers/authController.js';
import { getMyStats } from '../controllers/leaderboardController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const userRoutes = Router();

userRoutes.get('/me/stats', requireAuth, asyncHandler(getMyStats));
userRoutes.patch('/me', requireAuth, asyncHandler(updateProfile));
