import express from 'express';
import { z } from 'zod';
import {
  getAllExaminations,
  getExaminationById,
  getAvailableExaminations,
  createExamination,
  updateExamination,
  deleteExamination,
} from '../services/examinationService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const questionSchema = z.object({
  question_type: z.enum(['objective', 'written']),
  question: z.string(),
  options: z.array(z.string()).optional(),
  correct_answer: z.string().optional(),
  marks: z.number(),
  answer_guidelines: z.string().optional(),
});

const createExaminationSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    school: z.enum(['ICDS', 'KAS', 'both']),
    description: z.string().optional(),
    exam_type: z.enum(['objective', 'written', 'mixed']),
    duration_minutes: z.number().int().positive(),
    total_marks: z.number().optional(),
    passing_marks: z.number().positive(),
    questions: z.array(questionSchema).min(1, 'At least one question is required'),
    is_active: z.boolean().optional(),
    assigned_batches: z.array(z.string()).optional(),
    assigned_to: z.array(z.string().email()).optional(),
    show_results_immediately: z.boolean().optional(),
    randomize_questions: z.boolean().optional(),
    randomize_options: z.boolean().optional(),
  }),
});

const updateExaminationSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    school: z.enum(['ICDS', 'KAS', 'both']).optional(),
    description: z.string().optional(),
    exam_type: z.enum(['objective', 'written', 'mixed']).optional(),
    duration_minutes: z.number().int().positive().optional(),
    total_marks: z.number().optional(),
    passing_marks: z.number().positive().optional(),
    questions: z.array(questionSchema).optional(),
    is_active: z.boolean().optional(),
    assigned_batches: z.array(z.string()).optional(),
    assigned_to: z.array(z.string().email()).optional(),
    show_results_immediately: z.boolean().optional(),
    randomize_questions: z.boolean().optional(),
    randomize_options: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

// Public route (no auth required for checking available exams)
router.get('/available', authenticate, requireApproved, async (req, res, next) => {
  try {
    const examinations = await getAvailableExaminations(req.user.email, req.user.school);
    return successResponse(res, { examinations });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      exam_type: req.query.exam_type,
      is_active: req.query.is_active,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllExaminations(filters, pagination);
    return paginatedResponse(res, result.examinations, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const examination = await getExaminationById(req.params.id);
    return successResponse(res, { examination });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireAdmin, validate(createExaminationSchema), async (req, res, next) => {
  try {
    const examination = await createExamination(req.body, req.user.id);
    return successResponse(res, { examination }, 'Examination created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, validate(updateExaminationSchema), async (req, res, next) => {
  try {
    const examination = await updateExamination(req.params.id, req.body);
    return successResponse(res, { examination }, 'Examination updated successfully');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await deleteExamination(req.params.id);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

