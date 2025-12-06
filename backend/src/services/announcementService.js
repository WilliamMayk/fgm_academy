import prisma from '../config/database.js';
import { NotFoundError } from '../utils/errors.js';

export const getAllAnnouncements = async (filters = {}, pagination = {}) => {
  const {
    school,
    priority,
    is_active,
    batch_id,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (school) {
    where.OR = [
      { school: school },
      { school: 'both' },
    ];
  }
  if (priority) where.priority = priority;
  if (is_active !== undefined) where.is_active = is_active === 'true' || is_active === true;
  if (batch_id) {
    where.batch_ids = { has: batch_id };
  }
  if (search) {
    where.OR = [
      ...(where.OR || []),
      { title: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.announcement.count({ where }),
  ]);

  return {
    announcements,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAnnouncementById = async (announcementId) => {
  const announcement = await prisma.announcement.findUnique({
    where: { id: announcementId },
  });

  if (!announcement) {
    throw new NotFoundError('Announcement');
  }

  return announcement;
};

export const getRelevantAnnouncements = async (studentSchool, studentBatchId = null) => {
  const where = {
    is_active: true,
    OR: [
      { school: studentSchool },
      { school: 'both' },
    ],
  };

  // If batch_id is specified, filter by batch_ids
  if (studentBatchId) {
    where.AND = [
      {
        OR: [
          { batch_ids: { isEmpty: true } }, // No batch restriction
          { batch_ids: { has: studentBatchId } }, // Includes this batch
        ],
      },
    ];
  } else {
    // If no batch_id, only show announcements with no batch restriction
    where.batch_ids = { isEmpty: true };
  }

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: { created_date: 'desc' },
  });

  return announcements;
};

export const createAnnouncement = async (data, createdById) => {
  const announcement = await prisma.announcement.create({
    data: {
      title: data.title,
      content: data.content,
      school: data.school,
      priority: data.priority || 'normal',
      batch_ids: data.batch_ids || [],
      is_active: data.is_active !== undefined ? data.is_active : true,
      created_by_id: createdById,
    },
  });

  return announcement;
};

export const updateAnnouncement = async (announcementId, data) => {
  const announcement = await prisma.announcement.findUnique({
    where: { id: announcementId },
  });

  if (!announcement) {
    throw new NotFoundError('Announcement');
  }

  const updateData = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.content !== undefined) updateData.content = data.content;
  if (data.school !== undefined) updateData.school = data.school;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.batch_ids !== undefined) updateData.batch_ids = data.batch_ids;
  if (data.is_active !== undefined) updateData.is_active = data.is_active;

  const updatedAnnouncement = await prisma.announcement.update({
    where: { id: announcementId },
    data: updateData,
  });

  return updatedAnnouncement;
};

export const deleteAnnouncement = async (announcementId) => {
  const announcement = await prisma.announcement.findUnique({
    where: { id: announcementId },
  });

  if (!announcement) {
    throw new NotFoundError('Announcement');
  }

  await prisma.announcement.delete({
    where: { id: announcementId },
  });

  return { message: 'Announcement deleted successfully' };
};

