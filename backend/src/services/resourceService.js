import prisma from '../config/database.js';
import { NotFoundError } from '../utils/errors.js';

export const getAllResources = async (filters = {}, pagination = {}) => {
  const {
    school,
    category,
    is_active,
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
  if (category) where.category = category;
  if (is_active !== undefined) where.is_active = is_active === 'true' || is_active === true;
  if (search) {
    where.OR = [
      ...(where.OR || []),
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [resources, total] = await Promise.all([
    prisma.resource.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.resource.count({ where }),
  ]);

  return {
    resources,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getResourceById = async (resourceId) => {
  const resource = await prisma.resource.findUnique({
    where: { id: resourceId },
  });

  if (!resource) {
    throw new NotFoundError('Resource');
  }

  return resource;
};

export const getAvailableResources = async (studentSchool) => {
  const resources = await prisma.resource.findMany({
    where: {
      is_active: true,
      OR: [
        { school: studentSchool },
        { school: 'both' },
      ],
    },
    orderBy: { created_date: 'desc' },
  });

  return resources;
};

export const createResource = async (data, createdById) => {
  const resource = await prisma.resource.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      school: data.school,
      file_url: data.file_url,
      is_active: data.is_active !== undefined ? data.is_active : true,
      created_by_id: createdById,
    },
  });

  return resource;
};

export const updateResource = async (resourceId, data) => {
  const resource = await prisma.resource.findUnique({
    where: { id: resourceId },
  });

  if (!resource) {
    throw new NotFoundError('Resource');
  }

  const updateData = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.school !== undefined) updateData.school = data.school;
  if (data.file_url !== undefined) updateData.file_url = data.file_url;
  if (data.is_active !== undefined) updateData.is_active = data.is_active;

  const updatedResource = await prisma.resource.update({
    where: { id: resourceId },
    data: updateData,
  });

  return updatedResource;
};

export const deleteResource = async (resourceId) => {
  const resource = await prisma.resource.findUnique({
    where: { id: resourceId },
  });

  if (!resource) {
    throw new NotFoundError('Resource');
  }

  await prisma.resource.delete({
    where: { id: resourceId },
  });

  return { message: 'Resource deleted successfully' };
};

