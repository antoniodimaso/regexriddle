import { Router } from 'express';
import { login, logout, me, register, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { rateLimit } from '../middlewares/rateLimit.js';

export const authRoutes = Router();

authRoutes.post('/register', rateLimit({ keyPrefix: 'register', windowMs: 60_000, maxRequests: 5 }), asyncHandler(register));
authRoutes.post('/login', rateLimit({ keyPrefix: 'login', windowMs: 60_000, maxRequests: 10 }), asyncHandler(login));
authRoutes.post('/logout', asyncHandler(logout));
authRoutes.get('/me', asyncHandler(me));
authRoutes.patch('/me', requireAuth, asyncHandler(updateProfile));
