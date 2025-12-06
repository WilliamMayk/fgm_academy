import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllExaminations = async (filters = {}, pagination = {}) => {
  const {
    school,
    exam_type,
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
  if (exam_type) where.exam_type = exam_type;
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

  const [examinations, total] = await Promise.all([
    prisma.examination.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        _count: {
          select: {
            exam_results: true,
          },
        },
      },
    }),
    prisma.examination.count({ where }),
  ]);

  return {
    examinations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getExaminationById = async (examinationId) => {
  const examination = await prisma.examination.findUnique({
    where: { id: examinationId },
    include: {
      _count: {
        select: {
          exam_results: true,
        },
      },
    },
  });

  if (!examination) {
    throw new NotFoundError('Examination');
  }

  return examination;
};

export const getAvailableExaminations = async (studentEmail, studentSchool) => {
  // Get exams assigned to student or their school/batch
  const examinations = await prisma.examination.findMany({
    where: {
      is_active: true,
      OR: [
        { school: studentSchool },
        { school: 'both' },
        { assigned_to: { has: studentEmail } },
      ],
    },
    orderBy: { created_date: 'desc' },
  });

  // Check which exams student has already taken
  const takenExams = await prisma.examResult.findMany({
    where: { student_email: studentEmail },
    select: { exam_id: true },
  });

  const takenExamIds = new Set(takenExams.map(e => e.exam_id));

  // Filter out taken exams
  const available = examinations.filter(exam => !takenExamIds.has(exam.id));

  return available;
};

export const createExamination = async (data, createdById) => {
  // Validate questions JSON
  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new ValidationError('Questions array is required and must not be empty');
  }

  // Calculate total marks if not provided
  let totalMarks = data.total_marks;
  if (!totalMarks) {
    totalMarks = data.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  }

  const examination = await prisma.examination.create({
    data: {
      title: data.title,
      school: data.school,
      description: data.description,
      exam_type: data.exam_type,
      duration_minutes: data.duration_minutes,
      total_marks: totalMarks,
      passing_marks: data.passing_marks,
      questions: data.questions,
      is_active: data.is_active !== undefined ? data.is_active : true,
      assigned_batches: data.assigned_batches || [],
      assigned_to: data.assigned_to || [],
      show_results_immediately: data.show_results_immediately || false,
      randomize_questions: data.randomize_questions || false,
      randomize_options: data.randomize_options || false,
      created_by_id: createdById,
    },
  });

  return examination;
};

export const updateExamination = async (examinationId, data) => {
  const examination = await prisma.examination.findUnique({
    where: { id: examinationId },
  });

  if (!examination) {
    throw new NotFoundError('Examination');
  }

  const updateData = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.school !== undefined) updateData.school = data.school;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.exam_type !== undefined) updateData.exam_type = data.exam_type;
  if (data.duration_minutes !== undefined) updateData.duration_minutes = data.duration_minutes;
  if (data.passing_marks !== undefined) updateData.passing_marks = data.passing_marks;
  if (data.questions !== undefined) {
    updateData.questions = data.questions;
    // Recalculate total marks if questions changed
    if (!data.total_marks) {
      updateData.total_marks = data.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
    }
  }
  if (data.total_marks !== undefined) updateData.total_marks = data.total_marks;
  if (data.is_active !== undefined) updateData.is_active = data.is_active;
  if (data.assigned_batches !== undefined) updateData.assigned_batches = data.assigned_batches;
  if (data.assigned_to !== undefined) updateData.assigned_to = data.assigned_to;
  if (data.show_results_immediately !== undefined) updateData.show_results_immediately = data.show_results_immediately;
  if (data.randomize_questions !== undefined) updateData.randomize_questions = data.randomize_questions;
  if (data.randomize_options !== undefined) updateData.randomize_options = data.randomize_options;

  const updatedExamination = await prisma.examination.update({
    where: { id: examinationId },
    data: updateData,
  });

  return updatedExamination;
};

export const deleteExamination = async (examinationId) => {
  const examination = await prisma.examination.findUnique({
    where: { id: examinationId },
  });

  if (!examination) {
    throw new NotFoundError('Examination');
  }

  await prisma.examination.delete({
    where: { id: examinationId },
  });

  return { message: 'Examination deleted successfully' };
};

