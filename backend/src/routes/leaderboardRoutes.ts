import { Router } from 'express';
import { getLeaderboard, getMyStats } from '../controllers/leaderboardController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const leaderboardRoutes = Router();

leaderboardRoutes.get('/', asyncHandler(getLeaderboard));
leaderboardRoutes.get('/me/stats', requireAuth, asyncHandler(getMyStats));
