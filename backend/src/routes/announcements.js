import express from 'express';
import { z } from 'zod';
import {
  getAllAnnouncements,
  getAnnouncementById,
  getRelevantAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../services/announcementService.js';
import { authenticate, requireAdmin, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const createAnnouncementSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    content: z.string().min(1, 'Content is required'),
    school: z.enum(['ICDS', 'KAS', 'both']),
    priority: z.enum(['normal', 'important', 'urgent']).optional(),
    batch_ids: z.array(z.string()).optional(),
    is_active: z.boolean().optional(),
  }),
});

const updateAnnouncementSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    content: z.string().optional(),
    school: z.enum(['ICDS', 'KAS', 'both']).optional(),
    priority: z.enum(['normal', 'important', 'urgent']).optional(),
    batch_ids: z.array(z.string()).optional(),
    is_active: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

// Public route for students
router.get('/relevant', authenticate, requireApproved, async (req, res, next) => {
  try {
    const announcements = await getRelevantAnnouncements(req.user.school, req.user.batch_id);
    return successResponse(res, { announcements });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filters = {
      school: req.query.school,
      priority: req.query.priority,
      is_active: req.query.is_active,
      batch_id: req.query.batch_id,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllAnnouncements(filters, pagination);
    return paginatedResponse(res, result.announcements, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const announcement = await getAnnouncementById(req.params.id);
    return successResponse(res, { announcement });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireAdmin, validate(createAnnouncementSchema), async (req, res, next) => {
  try {
    const announcement = await createAnnouncement(req.body, req.user.id);
    return successResponse(res, { announcement }, 'Announcement created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, validate(updateAnnouncementSchema), async (req, res, next) => {
  try {
    const announcement = await updateAnnouncement(req.params.id, req.body);
    return successResponse(res, { announcement }, 'Announcement updated successfully');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await deleteAnnouncement(req.params.id);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

