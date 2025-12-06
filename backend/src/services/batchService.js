import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllBatches = async (filters = {}, pagination = {}) => {
  const {
    school,
    is_active,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (school) where.school = school;
  if (is_active !== undefined) where.is_active = is_active === 'true' || is_active === true;
  if (search) {
    where.batch_name = { contains: search, mode: 'insensitive' };
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [batches, total] = await Promise.all([
    prisma.batch.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        _count: {
          select: {
            users: true,
            applications: true,
          },
        },
      },
    }),
    prisma.batch.count({ where }),
  ]);

  return {
    batches,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getBatchById = async (batchId) => {
  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
    include: {
      _count: {
        select: {
          users: true,
          applications: true,
        },
      },
    },
  });

  if (!batch) {
    throw new NotFoundError('Batch');
  }

  return batch;
};

export const getActiveBatches = async (school = null) => {
  const where = { is_active: true };

  if (school) {
    where.school = school;
  }

  const batches = await prisma.batch.findMany({
    where,
    orderBy: { created_date: 'desc' },
    include: {
      _count: {
        select: {
          users: true,
          applications: true,
        },
      },
    },
  });

  return batches;
};

export const getBatchesBySchool = async (school) => {
  const batches = await prisma.batch.findMany({
    where: { school, is_active: true },
    orderBy: { created_date: 'desc' },
  });

  return batches;
};

export const createBatch = async (data, createdById) => {
  // Validate dates
  const admissionOpen = new Date(data.admission_open_date);
  const admissionClose = new Date(data.admission_close_date);
  const startDate = new Date(data.start_date);
  const endDate = new Date(data.end_date);

  if (admissionClose < admissionOpen) {
    throw new ValidationError('Admission close date must be after open date');
  }

  if (endDate < startDate) {
    throw new ValidationError('End date must be after start date');
  }

  const batch = await prisma.batch.create({
    data: {
      batch_name: data.batch_name,
      school: data.school,
      admission_open_date: admissionOpen,
      admission_close_date: admissionClose,
      start_date: startDate,
      end_date: endDate,
      is_active: data.is_active !== undefined ? data.is_active : true,
      created_by_id: createdById,
    },
  });

  return batch;
};

export const updateBatch = async (batchId, data) => {
  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
  });

  if (!batch) {
    throw new NotFoundError('Batch');
  }

  const updateData = {};

  if (data.batch_name !== undefined) updateData.batch_name = data.batch_name;
  if (data.school !== undefined) updateData.school = data.school;
  if (data.admission_open_date !== undefined) updateData.admission_open_date = new Date(data.admission_open_date);
  if (data.admission_close_date !== undefined) updateData.admission_close_date = new Date(data.admission_close_date);
  if (data.start_date !== undefined) updateData.start_date = new Date(data.start_date);
  if (data.end_date !== undefined) updateData.end_date = new Date(data.end_date);
  if (data.is_active !== undefined) updateData.is_active = data.is_active;

  // Validate dates if any are being updated
  if (updateData.admission_open_date || updateData.admission_close_date) {
    const admissionOpen = updateData.admission_open_date || batch.admission_open_date;
    const admissionClose = updateData.admission_close_date || batch.admission_close_date;
    if (admissionClose < admissionOpen) {
      throw new ValidationError('Admission close date must be after open date');
    }
  }

  if (updateData.start_date || updateData.end_date) {
    const startDate = updateData.start_date || batch.start_date;
    const endDate = updateData.end_date || batch.end_date;
    if (endDate < startDate) {
      throw new ValidationError('End date must be after start date');
    }
  }

  const updatedBatch = await prisma.batch.update({
    where: { id: batchId },
    data: updateData,
  });

  return updatedBatch;
};

export const deleteBatch = async (batchId) => {
  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
  });

  if (!batch) {
    throw new NotFoundError('Batch');
  }

  await prisma.batch.delete({
    where: { id: batchId },
  });

  return { message: 'Batch deleted successfully' };
};

export const getAdmissionStatus = async (school) => {
  const batches = await prisma.batch.findMany({
    where: {
      school,
      is_active: true,
    },
    orderBy: { admission_open_date: 'desc' },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const batch of batches) {
    const openDate = new Date(batch.admission_open_date);
    const closeDate = new Date(batch.admission_close_date);

    if (today >= openDate && today <= closeDate) {
      return {
        status: 'open',
        message: `Open until ${closeDate.toLocaleDateString()}`,
        closingDate: batch.admission_close_date,
        batch: batch,
      };
    } else if (today < openDate) {
      return {
        status: 'upcoming',
        message: `Opens ${openDate.toLocaleDateString()}`,
        openingDate: batch.admission_open_date,
        batch: batch,
      };
    }
  }

  return {
    status: 'closed',
    message: 'Currently closed',
  };
};

