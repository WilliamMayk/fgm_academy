import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllApplications = async (filters = {}, pagination = {}) => {
  const {
    school,
    status,
    batch_id,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (school) where.school = school;
  if (status) where.status = status;
  if (batch_id) where.batch_id = batch_id;
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { surname: { contains: search, mode: 'insensitive' } },
      { other_names: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            full_name: true,
            role: true,
            approval_status: true,
          },
        },
        batch: {
          select: {
            id: true,
            batch_name: true,
            school: true,
          },
        },
      },
    }),
    prisma.application.count({ where }),
  ]);

  return {
    applications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getApplicationById = async (applicationId) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          full_name: true,
          role: true,
          approval_status: true,
        },
      },
      batch: {
        select: {
          id: true,
          batch_name: true,
          school: true,
        },
      },
    },
  });

  if (!application) {
    throw new NotFoundError('Application');
  }

  return application;
};

export const getMyApplication = async (userId) => {
  const application = await prisma.application.findUnique({
    where: { user_id: userId },
    include: {
      batch: {
        select: {
          id: true,
          batch_name: true,
          school: true,
        },
      },
    },
  });

  return application; // Can be null if user hasn't applied
};

export const createApplication = async (userId, data) => {
  // Check if user already has an application
  const existingApplication = await prisma.application.findUnique({
    where: { user_id: userId },
  });

  if (existingApplication) {
    throw new ValidationError('You already have an application');
  }

  // Get user email
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!user) {
    throw new NotFoundError('User');
  }

  // Create application
  const application = await prisma.application.create({
    data: {
      user_id: userId,
      email: user.email,
      school: data.school,
      title: data.title,
      surname: data.surname,
      other_names: data.other_names,
      picture_url: data.picture_url,
      phone: data.phone,
      address_line: data.address_line,
      city: data.city,
      region: data.region,
      country: data.country,
      born_again_status: data.born_again_status,
      church_established_status: data.church_established_status,
      church_name: data.church_name,
      occupation_type: data.occupation_type,
      profession: data.profession,
      why_applying: data.why_applying,
      agreed_to_terms: data.agreed_to_terms,
      status: 'pending',
      created_by_id: userId,
    },
    include: {
      batch: {
        select: {
          id: true,
          batch_name: true,
          school: true,
        },
      },
    },
  });

  return application;
};

export const updateApplication = async (applicationId, data, currentUser) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new NotFoundError('Application');
  }

  // Only admins or the applicant can update
  if (currentUser.role !== 'admin' && application.user_id !== currentUser.id) {
    throw new ValidationError('You can only update your own application');
  }

  // Only admins can change status and assign batches
  const updateData = {};

  if (currentUser.role === 'admin') {
    if (data.status !== undefined) updateData.status = data.status;
    if (data.batch_id !== undefined) {
      updateData.batch_id = data.batch_id;
      // Get batch name if batch_id is provided
      if (data.batch_id) {
        const batch = await prisma.batch.findUnique({
          where: { id: data.batch_id },
          select: { batch_name: true },
        });
        if (batch) {
          updateData.batch_name = batch.batch_name;
        }
      } else {
        updateData.batch_name = null;
      }
    }
    if (data.admin_notes !== undefined) updateData.admin_notes = data.admin_notes;
    if (data.processed !== undefined) updateData.processed = data.processed;
  }

  // Both can update application fields (if status is pending)
  if (application.status === 'pending' || currentUser.role === 'admin') {
    if (data.title !== undefined) updateData.title = data.title;
    if (data.surname !== undefined) updateData.surname = data.surname;
    if (data.other_names !== undefined) updateData.other_names = data.other_names;
    if (data.picture_url !== undefined) updateData.picture_url = data.picture_url;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address_line !== undefined) updateData.address_line = data.address_line;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.region !== undefined) updateData.region = data.region;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.born_again_status !== undefined) updateData.born_again_status = data.born_again_status;
    if (data.church_established_status !== undefined) updateData.church_established_status = data.church_established_status;
    if (data.church_name !== undefined) updateData.church_name = data.church_name;
    if (data.occupation_type !== undefined) updateData.occupation_type = data.occupation_type;
    if (data.profession !== undefined) updateData.profession = data.profession;
    if (data.why_applying !== undefined) updateData.why_applying = data.why_applying;
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          full_name: true,
          role: true,
          approval_status: true,
        },
      },
      batch: {
        select: {
          id: true,
          batch_name: true,
          school: true,
        },
      },
    },
  });

  // If application is approved, update user
  if (data.status === 'approved' && application.status !== 'approved') {
    await prisma.user.update({
      where: { id: application.user_id },
      data: {
        approval_status: 'approved',
        school: updatedApplication.school,
        batch_id: updatedApplication.batch_id,
        batch_name: updatedApplication.batch_name,
      },
    });
  }

  return updatedApplication;
};

export const approveApplication = async (applicationId, batchId = null, adminNotes = null) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new NotFoundError('Application');
  }

  let batchData = {};
  if (batchId) {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      select: { batch_name: true },
    });
    if (batch) {
      batchData = {
        batch_id: batchId,
        batch_name: batch.batch_name,
      };
    }
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: 'approved',
      processed: true,
      ...batchData,
      ...(adminNotes && { admin_notes: adminNotes }),
    },
  });

  // Update user
  await prisma.user.update({
    where: { id: application.user_id },
    data: {
      approval_status: 'approved',
      school: application.school,
      ...batchData,
    },
  });

  return updatedApplication;
};

export const rejectApplication = async (applicationId, adminNotes = null) => {
  const application = await prisma.application.update({
    where: { id: applicationId },
    data: {
      status: 'rejected',
      processed: true,
      ...(adminNotes && { admin_notes: adminNotes }),
    },
  });

  return application;
};

