import express from 'express';
import { z } from 'zod';
import {
  getAllMessages,
  getMessageById,
  getInboxMessages,
  getSentMessages,
  getUnreadCount,
  sendMessage,
  markAsRead,
  deleteMessage,
} from '../services/messageService.js';
import { authenticate, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse, paginatedResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const sendMessageSchema = z.object({
  body: z.object({
    recipient_email: z.string().email().optional(),
    recipient_type: z.enum(['individual', 'admin_all']),
    subject: z.string().min(1, 'Subject is required'),
    content: z.string().min(1, 'Content is required'),
    parent_message_id: z.string().uuid().optional(),
  }),
});

// Routes (all require authentication and approval)
router.get('/', authenticate, requireApproved, async (req, res, next) => {
  try {
    const filters = {
      sender_email: req.query.sender_email,
      recipient_email: req.query.recipient_email,
      is_read: req.query.is_read,
      message_type: req.query.message_type,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getAllMessages(filters, pagination);
    return paginatedResponse(res, result.messages, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/inbox', authenticate, requireApproved, async (req, res, next) => {
  try {
    const filters = {
      is_read: req.query.is_read,
      search: req.query.search,
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'created_date',
      sortOrder: req.query.sortOrder || 'desc',
    };

    const result = await getInboxMessages(req.user.email, filters, pagination);
    return paginatedResponse(res, result.messages, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/sent', authenticate, requireApproved, async (req, res, next) => {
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

    const result = await getSentMessages(req.user.email, filters, pagination);
    return paginatedResponse(res, result.messages, result.pagination);
  } catch (error) {
    next(error);
  }
});

router.get('/unread', authenticate, requireApproved, async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user.email);
    return successResponse(res, { count });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, requireApproved, async (req, res, next) => {
  try {
    const message = await getMessageById(req.params.id);
    // Users can only view their own messages
    if (message.sender_email !== req.user.email && message.recipient_email !== req.user.email) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied', code: 'AUTHORIZATION_ERROR' },
      });
    }
    return successResponse(res, { message });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireApproved, validate(sendMessageSchema), async (req, res, next) => {
  try {
    const messages = await sendMessage(
      { ...req.body, user_id: req.user.id },
      req.user.email,
      req.user.full_name
    );
    return successResponse(res, { messages }, 'Message sent successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/read', authenticate, requireApproved, async (req, res, next) => {
  try {
    const message = await markAsRead(req.params.id, req.user.email);
    return successResponse(res, { message }, 'Message marked as read');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireApproved, async (req, res, next) => {
  try {
    const result = await deleteMessage(req.params.id, req.user.email);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

