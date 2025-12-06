import express from 'express';
import { z } from 'zod';
import {
  getAllUsers,
  getUserById,
  updateUser,
  approveUser,
  suspendUser,
  getStudents,
  getAdmins,
} from '../services/userService.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const updateUserSchema = z.object({
  body: z.object({
    full_name: z.string().min(2).optional(),
    approval_status: z.enum(['pending', 'approved', 'suspended']).optional(),
    program_status: z.enum(['active', 'completed', 'dropped', 'suspended']).optional(),
    role: z.enum(['admin', 'user']).optional(),
    school: z.enum(['ICDS', 'KAS']).optional(),
    batch_id: z.string().uuid().optional().nullable(),
    batch_name: z.string().optional(),
    admin_notes: z.string().optional(),
    completed_programs: z.array(z.string()).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

const approveUserSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    admin_notes: z.string().optional(),
  }),
});

// Routes
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filters = {
      role: req.query.role,
      school: req.query.school,
      approval_status: req.query.approval_status,
      program_status: req.query.program_status,
      batch_id: req.query.batch_id,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllUsers(filters, pagination);
    return paginatedResponse(res, result.users, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/students', authenticate, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      approval_status: req.query.approval_status,
      program_status: req.query.program_status,
      batch_id: req.query.batch_id,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getStudents(filters, pagination);
    return paginatedResponse(res, result.users, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/admins', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAdmins(filters, pagination);
    return paginatedResponse(res, result.users, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);
    return successResponse(res, { user });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, validate(updateUserSchema), async (req, res, next) => {
  try {
    const user = await updateUser(req.params.id, req.body, req.user);
    return successResponse(res, { user }, 'User updated successfully');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/approve', authenticate, requireAdmin, validate(approveUserSchema), async (req, res, next) => {
  try {
    const user = await approveUser(req.params.id, req.body.admin_notes);
    return successResponse(res, { user }, 'User approved successfully');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/suspend', authenticate, requireAdmin, validate(approveUserSchema), async (req, res, next) => {
  try {
    const user = await suspendUser(req.params.id, req.body.admin_notes);
    return successResponse(res, { user }, 'User suspended successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

