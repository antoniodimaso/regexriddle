import { Router } from 'express';
import { login, logout, me, register, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { RATE_LIMITS } from '../config/security.js';

export const authRoutes = Router();

authRoutes.post('/register', rateLimit(RATE_LIMITS.register), asyncHandler(register));
authRoutes.post('/login', rateLimit(RATE_LIMITS.login), asyncHandler(login));
authRoutes.post('/logout', asyncHandler(logout));
authRoutes.get('/me', asyncHandler(me));
authRoutes.patch('/me', requireAuth, asyncHandler(updateProfile));
