import express from 'express';
import { z } from 'zod';
import {
  getAllSettings,
  getSettingByKey,
  createOrUpdateSetting,
  updateSetting,
  deleteSetting,
} from '../services/siteSettingService.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { successResponse } from '../utils/response.js';

const router = express.Router();

// Validation schemas
const createSettingSchema = z.object({
  body: z.object({
    setting_key: z.string().min(1, 'Setting key is required'),
    setting_value: z.string(),
    setting_type: z.string().optional(),
  }),
});

const updateSettingSchema = z.object({
  body: z.object({
    setting_value: z.string().optional(),
    setting_type: z.string().optional(),
  }),
  params: z.object({
    key: z.string(),
  }),
});

// Public route - get all settings (for frontend)
router.get('/', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    return successResponse(res, { settings });
  } catch (error) {
    next(error);
  }
});

router.get('/:key', async (req, res, next) => {
  try {
    const setting = await getSettingByKey(req.params.key);
    return successResponse(res, { setting });
  } catch (error) {
    next(error);
  }
});

// Protected routes (admin only)
router.use(authenticate);
router.use(requireAdmin);

router.post('/', validate(createSettingSchema), async (req, res, next) => {
  try {
    const setting = await createOrUpdateSetting(req.body, req.user.id);
    return successResponse(res, { setting }, 'Setting created/updated successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:key', validate(updateSettingSchema), async (req, res, next) => {
  try {
    const setting = await updateSetting(req.params.key, req.body);
    return successResponse(res, { setting }, 'Setting updated successfully');
  } catch (error) {
    next(error);
  }
});

router.delete('/:key', async (req, res, next) => {
  try {
    const result = await deleteSetting(req.params.key);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

