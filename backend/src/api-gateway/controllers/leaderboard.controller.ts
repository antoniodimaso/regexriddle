import type { Request, Response } from 'express';
import { leaderboardPublicApi } from '../../modules/leaderboard/leaderboard.public.js';
import { leaderboardQuerySchema } from '../../modules/leaderboard/leaderboard.schemas.js';
import { toLeaderboardEntryDto } from '../dto/leaderboard.dto.js';
import { toUserStatsDto } from '../dto/stats.dto.js';
import { requireAuthenticatedUser } from '../requestContext.js';

export async function getLeaderboard(req: Request, res: Response) {
  const { limit } = leaderboardQuerySchema.parse(req.query);
  const entries = await leaderboardPublicApi.getLeaderboardEntries({ limit });
  res.json({ leaderboard: entries.map(toLeaderboardEntryDto), limit });
}

export async function getMyStats(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);
  const stats = await leaderboardPublicApi.getMyStatsForUser(userId);
  res.json({ stats: toUserStatsDto(stats) });
}
