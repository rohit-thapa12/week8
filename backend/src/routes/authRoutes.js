import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/authController.js';

// Slows down password guessing: 20 failed attempts per address in 15 minutes.
const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Please wait 15 minutes and try again.' },
});

export const authRoutes = Router();

authRoutes.post('/signup', limitAttempts, auth.signUp);
authRoutes.post('/login', limitAttempts, auth.logIn);
authRoutes.get('/session', auth.restoreSession);
authRoutes.post('/logout', auth.logOut);
