import type { Request, Response } from 'express';
import { leaderboardPublicApi } from '../../modules/leaderboard/leaderboard.public.js';
import { toLeaderboardEntryDto, toUserStatsDto } from '../dto/leaderboard.dto.js';
import { requireAuthenticatedUser } from '../requestContext.js';

export async function getLeaderboard(_req: Request, res: Response) {
  const entries = await leaderboardPublicApi.getLeaderboardEntries();
  res.json({ leaderboard: entries.map(toLeaderboardEntryDto) });
}

export async function getMyStats(req: Request, res: Response) {
  const userId = requireAuthenticatedUser(req);
  const stats = await leaderboardPublicApi.getMyStatsForUser(userId);
  res.json({ stats: toUserStatsDto(stats) });
}
