import express from 'express';
import { z } from 'zod';
import {
  getAllResources,
  getResourceById,
  getAvailableResources,
  createResource,
  updateResource,
  deleteResource,
} from '../services/resourceService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const createResourceSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    category: z.string().min(1, 'Category is required'),
    school: z.enum(['ICDS', 'KAS', 'both']),
    file_url: z.string().url('Invalid file URL'),
    is_active: z.boolean().optional(),
  }),
});

const updateResourceSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    school: z.enum(['ICDS', 'KAS', 'both']).optional(),
    file_url: z.string().url().optional(),
    is_active: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

// Public route for students
router.get('/available', authenticate, requireApproved, async (req, res, next) => {
  try {
    const resources = await getAvailableResources(req.user.school);
    return successResponse(res, { resources });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      category: req.query.category,
      is_active: req.query.is_active,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllResources(filters, pagination);
    return paginatedResponse(res, result.resources, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const resource = await getResourceById(req.params.id);
    return successResponse(res, { resource });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireAdmin, validate(createResourceSchema), async (req, res, next) => {
  try {
    const resource = await createResource(req.body, req.user.id);
    return successResponse(res, { resource }, 'Resource created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, validate(updateResourceSchema), async (req, res, next) => {
  try {
    const resource = await updateResource(req.params.id, req.body);
    return successResponse(res, { resource }, 'Resource updated successfully');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await deleteResource(req.params.id);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

