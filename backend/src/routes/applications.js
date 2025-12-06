import express from 'express';
import { z } from 'zod';
import {
  getAllApplications,
  getApplicationById,
  getMyApplication,
  createApplication,
  updateApplication,
  approveApplication,
  rejectApplication,
} from '../services/applicationService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const createApplicationSchema = z.object({
  body: z.object({
    school: z.enum(['ICDS', 'KAS']),
    title: z.string().optional(),
    surname: z.string().min(1, 'Surname is required'),
    other_names: z.string().min(1, 'Other names are required'),
    picture_url: z.string().url().optional(),
    phone: z.string().optional(),
    address_line: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    region: z.string().optional(),
    country: z.string().min(1, 'Country is required'),
    born_again_status: z.string().min(1, 'Born again status is required'),
    church_established_status: z.string().min(1, 'Church established status is required'),
    church_name: z.string().optional(),
    occupation_type: z.enum(['Student', 'Worker']).optional(),
    profession: z.string().optional(),
    why_applying: z.string().min(1, 'Why applying is required'),
    agreed_to_terms: z.boolean().refine(val => val === true, 'You must agree to terms'),
  }),
});

const updateApplicationSchema = z.object({
  body: z.object({
    school: z.enum(['ICDS', 'KAS']).optional(),
    title: z.string().optional(),
    surname: z.string().optional(),
    other_names: z.string().optional(),
    picture_url: z.string().url().optional(),
    phone: z.string().optional(),
    address_line: z.string().optional(),
    city: z.string().optional(),
    region: z.string().optional(),
    country: z.string().optional(),
    born_again_status: z.string().optional(),
    church_established_status: z.string().optional(),
    church_name: z.string().optional(),
    occupation_type: z.enum(['Student', 'Worker']).optional(),
    profession: z.string().optional(),
    why_applying: z.string().optional(),
    status: z.enum(['pending', 'approved', 'rejected']).optional(),
    admin_notes: z.string().optional(),
    batch_id: z.string().uuid().optional().nullable(),
    processed: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

const approveApplicationSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    batch_id: z.string().uuid().optional(),
    admin_notes: z.string().optional(),
  }),
});

// Routes
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      status: req.query.status,
      batch_id: req.query.batch_id,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllApplications(filters, pagination);
    return paginatedResponse(res, result.applications, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/my', authenticate, async (req, res, next) => {
  try {
    const application = await getMyApplication(req.user.id);
    if (!application) {
      return successResponse(res, { application: null }, 'No application found');
    }
    return successResponse(res, { application });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const application = await getApplicationById(req.params.id);
    return successResponse(res, { application });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, validate(createApplicationSchema), async (req, res, next) => {
  try {
    const application = await createApplication(req.user.id, req.body);
    return successResponse(res, { application }, 'Application created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, validate(updateApplicationSchema), async (req, res, next) => {
  try {
    const application = await updateApplication(req.params.id, req.body, req.user);
    return successResponse(res, { application }, 'Application updated successfully');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/approve', authenticate, requireAdmin, validate(approveApplicationSchema), async (req, res, next) => {
  try {
    const application = await approveApplication(
      req.params.id,
      req.body.batch_id,
      req.body.admin_notes
    );
    return successResponse(res, { application }, 'Application approved successfully');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/reject', authenticate, requireAdmin, validate(approveApplicationSchema), async (req, res, next) => {
  try {
    const application = await rejectApplication(req.params.id, req.body.admin_notes);
    return successResponse(res, { application }, 'Application rejected successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

