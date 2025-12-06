import express from 'express';
import { z } from 'zod';
import { register, login, refreshToken, getCurrentUser } from '../services/authService.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

// Routes
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { email, password, full_name } = req.body;
    const result = await register(email, password, full_name);
    return successResponse(res, result, 'User registered successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await login(email, password);
    return successResponse(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
});

router.post('/refresh', validate(refreshTokenSchema), async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await refreshToken(refreshToken);
    return successResponse(res, result, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);
    return successResponse(res, { user }, 'User retrieved successfully');
  } catch (error) {
    next(error);
  }
});

router.post('/logout', authenticate, async (req, res, next) => {
  try {
    // In a stateless JWT system, logout is handled client-side by removing the token
    // If you need server-side token blacklisting, implement a token blacklist table
    return successResponse(res, null, 'Logout successful');
  } catch (error) {
    next(error);
  }
});

export default router;

