import { Router } from 'express';
import { RATE_LIMITS } from '../config/security.js';
import { avatarUpload } from '../middlewares/avatarUpload.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../shared/http/asyncHandler.js';
import { createAttempt, getMyAttemptsForChallenge } from './controllers/attempts.controller.js';
import { login, logout, me, register } from './controllers/auth.controller.js';
import { createChallenge, deleteChallenge, getChallenge, listChallenges } from './controllers/challenges.controller.js';
import { getLeaderboard, getMyStats } from './controllers/leaderboard.controller.js';
import { getPublicUserProfile, updateProfile, uploadAvatar } from './controllers/users.controller.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'regexriddle-backend' });
});

apiRoutes.post('/auth/register', rateLimit(RATE_LIMITS.register), asyncHandler(register));
apiRoutes.post('/auth/login', rateLimit(RATE_LIMITS.login), asyncHandler(login));
apiRoutes.post('/auth/logout', asyncHandler(logout));
apiRoutes.get('/auth/me', asyncHandler(me));

// Backward-compatible alias kept for existing frontend/client calls.
apiRoutes.patch('/auth/me', requireAuth, asyncHandler(updateProfile));

apiRoutes.get('/challenges', requireAuth, asyncHandler(listChallenges));
apiRoutes.post('/challenges', requireAuth, rateLimit(RATE_LIMITS.createChallenge), asyncHandler(createChallenge));
apiRoutes.get('/challenges/:id', requireAuth, asyncHandler(getChallenge));
apiRoutes.delete('/challenges/:id', requireAuth, asyncHandler(deleteChallenge));
apiRoutes.post('/challenges/:id/attempts', requireAuth, rateLimit(RATE_LIMITS.attempt), asyncHandler(createAttempt));
apiRoutes.get('/challenges/:id/attempts/me', requireAuth, asyncHandler(getMyAttemptsForChallenge));

apiRoutes.get('/leaderboard', requireAuth, asyncHandler(getLeaderboard));
apiRoutes.get('/users/me/stats', requireAuth, asyncHandler(getMyStats));
apiRoutes.patch('/users/me', requireAuth, asyncHandler(updateProfile));
apiRoutes.post(
  '/users/me/avatar',
  requireAuth,
  rateLimit(RATE_LIMITS.avatarUpload),
  avatarUpload.single('avatar'),
  asyncHandler(uploadAvatar)
);
apiRoutes.get('/users/:username', requireAuth, asyncHandler(getPublicUserProfile));
