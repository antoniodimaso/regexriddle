import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { challengeRoutes } from './challengeRoutes.js';
import { leaderboardRoutes } from './leaderboardRoutes.js';
import { userRoutes } from './userRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'regexriddle-backend' });
});

apiRoutes.get('/debug/boom', () => {
  throw new Error('Intentional 500 test');
});

apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/challenges', challengeRoutes);
apiRoutes.use('/leaderboard', leaderboardRoutes);
apiRoutes.use('/users', userRoutes);
