import express from 'express';
import { z } from 'zod';
import {
  getAllBatches,
  getBatchById,
  getActiveBatches,
  getBatchesBySchool,
  createBatch,
  updateBatch,
  deleteBatch,
  getAdmissionStatus,
} from '../services/batchService.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const createBatchSchema = z.object({
  body: z.object({
    batch_name: z.string().min(1, 'Batch name is required'),
    school: z.enum(['ICDS', 'KAS']),
    admission_open_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    admission_close_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    is_active: z.boolean().optional(),
  }),
});

const updateBatchSchema = z.object({
  body: z.object({
    batch_name: z.string().optional(),
    school: z.enum(['ICDS', 'KAS']).optional(),
    admission_open_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    admission_close_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    is_active: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

// PUBLIC routes (no auth required)
router.get('/active', async (req, res, next) => {
  try {
    const batches = await getActiveBatches(req.query.school);
    return successResponse(res, { batches });
  } catch (error) {
    next(error);
  }
});

router.get('/school/:school', async (req, res, next) => {
  try {
    const batches = await getBatchesBySchool(req.params.school);
    return successResponse(res, { batches });
  } catch (error) {
    next(error);
  }
});

router.get('/admission-status/:school', async (req, res, next) => {
  try {
    const status = await getAdmissionStatus(req.params.school);
    return successResponse(res, { status });
  } catch (error) {
    next(error);
  }
});

// PROTECTED routes (authentication required)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      is_active: req.query.is_active,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllBatches(filters, pagination);
    return paginatedResponse(res, result.batches, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const batch = await getBatchById(req.params.id);
    return successResponse(res, { batch });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireAdmin, validate(createBatchSchema), async (req, res, next) => {
  try {
    const batch = await createBatch(req.body, req.user.id);
    return successResponse(res, { batch }, 'Batch created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, validate(updateBatchSchema), async (req, res, next) => {
  try {
    const batch = await updateBatch(req.params.id, req.body);
    return successResponse(res, { batch }, 'Batch updated successfully');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await deleteBatch(req.params.id);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;