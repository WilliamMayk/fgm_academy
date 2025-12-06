import prisma from '../config/database.js';
import { NotFoundError, ValidationError, AuthorizationError } from '../utils/errors.js';

export const getAllUsers = async (filters = {}, pagination = {}) => {
  const {
    role,
    school,
    approval_status,
    program_status,
    search,
    batch_id,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (role) where.role = role;
  if (school) where.school = school;
  if (approval_status) where.approval_status = approval_status;
  if (program_status) where.program_status = program_status;
  if (batch_id) where.batch_id = batch_id;
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { full_name: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        email: true,
        full_name: true,
        role: true,
        school: true,
        batch_id: true,
        batch_name: true,
        approval_status: true,
        program_status: true,
        completed_programs: true,
        created_date: true,
        updated_date: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getUserById = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      full_name: true,
      role: true,
      school: true,
      batch_id: true,
      batch_name: true,
      approval_status: true,
      program_status: true,
      completed_programs: true,
      admin_notes: true,
      viewed_approval: true,
      created_date: true,
      updated_date: true,
    },
  });

  if (!user) {
    throw new NotFoundError('User');
  }

  return user;
};

export const updateUser = async (userId, data, currentUser) => {
  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existingUser) {
    throw new NotFoundError('User');
  }

  // Non-admins can only update their own profile
  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    throw new AuthorizationError('You can only update your own profile');
  }

  // Admins can update approval status, role, etc.
  // Regular users can only update certain fields
  const updateData = {};

  if (currentUser.role === 'admin') {
    // Admin can update everything
    if (data.approval_status !== undefined) updateData.approval_status = data.approval_status;
    if (data.program_status !== undefined) updateData.program_status = data.program_status;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.school !== undefined) updateData.school = data.school;
    if (data.batch_id !== undefined) updateData.batch_id = data.batch_id;
    if (data.batch_name !== undefined) updateData.batch_name = data.batch_name;
    if (data.admin_notes !== undefined) updateData.admin_notes = data.admin_notes;
    if (data.completed_programs !== undefined) updateData.completed_programs = data.completed_programs;
  }

  // Both can update
  if (data.full_name !== undefined) updateData.full_name = data.full_name;

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      full_name: true,
      role: true,
      school: true,
      batch_id: true,
      batch_name: true,
      approval_status: true,
      program_status: true,
      completed_programs: true,
      admin_notes: true,
      viewed_approval: true,
      created_date: true,
      updated_date: true,
    },
  });

  return updatedUser;
};

export const approveUser = async (userId, adminNotes = null) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      approval_status: 'approved',
      ...(adminNotes && { admin_notes: adminNotes }),
    },
    select: {
      id: true,
      email: true,
      full_name: true,
      role: true,
      school: true,
      approval_status: true,
    },
  });

  return user;
};

export const suspendUser = async (userId, adminNotes = null) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      approval_status: 'suspended',
      ...(adminNotes && { admin_notes: adminNotes }),
    },
    select: {
      id: true,
      email: true,
      full_name: true,
      role: true,
      school: true,
      approval_status: true,
    },
  });

  return user;
};

export const getStudents = async (filters = {}, pagination = {}) => {
  return getAllUsers({ ...filters, role: 'user' }, pagination);
};

export const getAdmins = async (filters = {}, pagination = {}) => {
  return getAllUsers({ ...filters, role: 'admin' }, pagination);
};

