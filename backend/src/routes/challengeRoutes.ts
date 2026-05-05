import { Router } from 'express';
import {
  createAttempt,
  createChallenge,
  getChallenge,
  getMyAttemptsForChallenge,
  listChallenges
} from '../controllers/challengeController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { rateLimit } from '../middlewares/rateLimit.js';

export const challengeRoutes = Router();

challengeRoutes.get('/', asyncHandler(listChallenges));
challengeRoutes.post('/', requireAuth, asyncHandler(createChallenge));
challengeRoutes.get('/:id', asyncHandler(getChallenge));
challengeRoutes.post('/:id/attempts', requireAuth, rateLimit({ keyPrefix: 'attempt', windowMs: 60_000, maxRequests: 30 }), asyncHandler(createAttempt));
challengeRoutes.get('/:id/attempts/me', requireAuth, asyncHandler(getMyAttemptsForChallenge));
