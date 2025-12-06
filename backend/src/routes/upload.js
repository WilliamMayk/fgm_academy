import express from 'express';
import { upload, saveFileMetadata, getFileMetadata, deleteFile } from '../services/uploadService.js';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/response.js';

const router = express.Router();

// Upload single file (requires authentication)
router.post('/', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'No file uploaded',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    const asset = await saveFileMetadata(req.file, req.user.email);
    return successResponse(res, {
      id: asset.id,
      file_url: asset.file_url,
      file_name: asset.file_name,
      file_type: asset.file_type,
      file_size: asset.file_size,
    }, 'File uploaded successfully', 201);
  } catch (error) {
    next(error);
  }
});

// Get file metadata (requires authentication)
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const asset = await getFileMetadata(req.params.id);
    return successResponse(res, { asset });
  } catch (error) {
    next(error);
  }
});

// Delete file (requires authentication)
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const result = await deleteFile(req.params.id);
    return successResponse(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;

