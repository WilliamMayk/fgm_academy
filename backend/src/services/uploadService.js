import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { config } from '../config/env.js';
import prisma from '../config/database.js';
import { NotFoundError } from '../utils/errors.js';

// Ensure upload directory exists
const uploadDir = config.upload.uploadDir;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${randomUUID()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allow images and documents
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images and documents are allowed.'), false);
  }
};

// Multer configuration
export const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
  fileFilter,
});

// Save file metadata to database
export const saveFileMetadata = async (file, uploadedByEmail) => {
  const fileUrl = `/uploads/${file.filename}`;
  const fullUrl = `${process.env.BASE_URL || 'http://localhost:3000'}${fileUrl}`;

  const asset = await prisma.asset.create({
    data: {
      file_name: file.originalname,
      file_url: fullUrl,
      file_type: file.mimetype,
      file_size: file.size,
      uploaded_by: uploadedByEmail,
    },
  });

  return {
    ...asset,
    file_url: fullUrl,
    local_path: file.path,
  };
};

// Get file metadata
export const getFileMetadata = async (fileId) => {
  const asset = await prisma.asset.findUnique({
    where: { id: fileId },
  });

  if (!asset) {
    throw new NotFoundError('File');
  }

  return asset;
};

// Delete file
export const deleteFile = async (fileId) => {
  const asset = await prisma.asset.findUnique({
    where: { id: fileId },
  });

  if (!asset) {
    throw new NotFoundError('File');
  }

  // Extract filename from URL
  const filename = asset.file_url.split('/').pop();
  const filePath = path.join(uploadDir, filename);

  // Delete file from filesystem
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  // Delete from database
  await prisma.asset.delete({
    where: { id: fileId },
  });

  return { message: 'File deleted successfully' };
};

