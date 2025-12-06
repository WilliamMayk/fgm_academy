import express from 'express';
import { z } from 'zod';
import {
  getAllAttendances,
  getAttendanceById,
  getTodayAttendance,
  getStudentAttendance,
  checkIn,
  checkOut,
  getAttendanceStats,
} from '../services/attendanceService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const checkInSchema = z.object({
  body: z.object({
    school: z.enum(['ICDS', 'KAS']),
    latitude: z.string().optional(),
    longitude: z.string().optional(),
    location_address: z.string().optional(),
    photo_url: z.string().url().optional(),
  }),
});

// Routes
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      student_email: req.query.student_email,
      school: req.query.school,
      session_date: req.query.session_date,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllAttendances(filters, pagination);
    return paginatedResponse(res, result.attendances, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/today', authenticate, requireApproved, async (req, res, next) => {
  try {
    const attendance = await getTodayAttendance(req.user.email);
    return successResponse(res, { attendance });
  } catch (error) {
    next(error);
  }
});

router.get('/student/:email', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      session_date: req.query.session_date,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getStudentAttendance(req.params.email, filters, pagination);
    return paginatedResponse(res, result.attendances, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/stats', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
    };

    const stats = await getAttendanceStats(filters);
    return successResponse(res, { stats });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, requireApproved, async (req, res, next) => {
  try {
    const attendance = await getAttendanceById(req.params.id);
    // Students can only view their own attendance
    if (req.user.role !== 'admin' && attendance.student_email !== req.user.email) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied', code: 'AUTHORIZATION_ERROR' },
      });
    }
    return successResponse(res, { attendance });
  } catch (error) {
    next(error);
  }
});

router.post('/checkin', authenticate, requireApproved, validate(checkInSchema), async (req, res, next) => {
  try {
    const attendance = await checkIn(
      { ...req.body, user_id: req.user.id },
      req.user.email,
      req.user.full_name
    );
    return successResponse(res, { attendance }, 'Checked in successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/checkout', authenticate, requireApproved, async (req, res, next) => {
  try {
    const attendance = await checkOut(req.params.id, req.user.email);
    return successResponse(res, { attendance }, 'Checked out successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

