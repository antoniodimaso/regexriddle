import { Router } from 'express';
import { getLeaderboard } from '../controllers/leaderboardController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const leaderboardRoutes = Router();

leaderboardRoutes.get('/', asyncHandler(getLeaderboard));
