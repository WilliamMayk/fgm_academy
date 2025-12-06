import express from 'express';
import { z } from 'zod';
import {
  getAllExamResults,
  getExamResultById,
  getStudentExamResults,
  getExamResultsByExam,
  submitExam,
  updateExamResult,
  getExamStats,
} from '../services/examResultService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const submitExamSchema = z.object({
  body: z.object({
    exam_id: z.string().uuid(),
    answers: z.record(z.string(), z.string()), // Object with question index as key
    time_taken_minutes: z.number().int().positive(),
  }),
});

const updateExamResultSchema = z.object({
  body: z.object({
    score: z.number().optional(),
    status: z.enum(['passed', 'failed', 'pending_review']).optional(),
    answers: z.any().optional(), // JSON object
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

// Routes
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      exam_id: req.query.exam_id,
      student_email: req.query.student_email,
      status: req.query.status,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'completed_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllExamResults(filters, pagination);
    return paginatedResponse(res, result.examResults, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/student/:email', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const results = await getStudentExamResults(req.params.email);
    return successResponse(res, { results });
  } catch (error) {
    next(error);
  }
});

router.get('/my', authenticate, requireApproved, async (req, res, next) => {
  try {
    const results = await getStudentExamResults(req.user.email);
    return successResponse(res, { results });
  } catch (error) {
    next(error);
  }
});

router.get('/exam/:examId', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const results = await getExamResultsByExam(req.params.examId);
    return successResponse(res, { results });
  } catch (error) {
    next(error);
  }
});

router.get('/stats/:examId', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const stats = await getExamStats(req.params.examId);
    return successResponse(res, { stats });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, requireApproved, async (req, res, next) => {
  try {
    const result = await getExamResultById(req.params.id);
    // Students can only view their own results
    if (req.user.role !== 'admin' && result.student_email !== req.user.email) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied', code: 'AUTHORIZATION_ERROR' },
      });
    }
    return successResponse(res, { result });
  } catch (error) {
    next(error);
  }
});

router.post('/submit', authenticate, requireApproved, validate(submitExamSchema), async (req, res, next) => {
  try {
    const result = await submitExam(
      req.body.exam_id,
      req.user.email,
      req.user.full_name,
      req.body.answers,
      req.body.time_taken_minutes
    );
    return successResponse(res, { result }, 'Exam submitted successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, validate(updateExamResultSchema), async (req, res, next) => {
  try {
    const result = await updateExamResult(req.params.id, req.body);
    return successResponse(res, { result }, 'Exam result updated successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

