import type { Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';
import { getLeaderboardEntries, getMyStatsForUser } from '../services/leaderboardService.js';
import { serializeLeaderboardEntry, serializeUserStats } from '../serializers/leaderboardSerializer.js';

export async function getLeaderboard(_req: Request, res: Response) {
  const entries = await getLeaderboardEntries();

  res.json({ leaderboard: entries.map(serializeLeaderboardEntry) });
}

export async function getMyStats(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    throw new ApiError(401, 'Authentication required');
  }

  const stats = await getMyStatsForUser(userId);

  res.json({ stats: serializeUserStats(stats) });
}
