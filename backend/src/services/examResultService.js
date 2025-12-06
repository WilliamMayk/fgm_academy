import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllExamResults = async (filters = {}, pagination = {}) => {
  const {
    exam_id,
    student_email,
    status,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'completed_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (exam_id) where.exam_id = exam_id;
  if (student_email) where.student_email = student_email;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { student_name: { contains: search, mode: 'insensitive' } },
      { student_email: { contains: search, mode: 'insensitive' } },
      { exam_title: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [examResults, total] = await Promise.all([
    prisma.examResult.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            exam_type: true,
          },
        },
      },
    }),
    prisma.examResult.count({ where }),
  ]);

  return {
    examResults,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getExamResultById = async (resultId) => {
  const result = await prisma.examResult.findUnique({
    where: { id: resultId },
    include: {
      exam: {
        select: {
          id: true,
          title: true,
          exam_type: true,
          questions: true,
        },
      },
    },
  });

  if (!result) {
    throw new NotFoundError('Exam result');
  }

  return result;
};

export const getStudentExamResults = async (studentEmail) => {
  const results = await prisma.examResult.findMany({
    where: { student_email: studentEmail },
    orderBy: { completed_date: 'desc' },
    include: {
      exam: {
        select: {
          id: true,
          title: true,
          exam_type: true,
        },
      },
    },
  });

  return results;
};

export const getExamResultsByExam = async (examId) => {
  const results = await prisma.examResult.findMany({
    where: { exam_id: examId },
    orderBy: { completed_date: 'desc' },
  });

  return results;
};

export const submitExam = async (examId, studentEmail, studentName, answers, timeTakenMinutes) => {
  // Check if exam exists
  const exam = await prisma.examination.findUnique({
    where: { id: examId },
  });

  if (!exam) {
    throw new NotFoundError('Examination');
  }

  // Check if already submitted
  const existingResult = await prisma.examResult.findFirst({
    where: {
      exam_id: examId,
      student_email: studentEmail,
    },
  });

  if (existingResult) {
    throw new ValidationError('You have already submitted this exam');
  }

  // Calculate score
  let score = 0;
  const questions = Array.isArray(exam.questions) ? exam.questions : [];

  questions.forEach((question, index) => {
    const answer = answers[index];
    if (answer && question.correct_answer && answer === question.correct_answer) {
      score += question.marks || 1;
    }
  });

  const totalMarks = exam.total_marks || questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  const percentage = (score / totalMarks) * 100;
  const passingPercentage = (exam.passing_marks / totalMarks) * 100;

  // Determine status
  let status = 'pending_review';
  if (exam.exam_type === 'objective') {
    status = percentage >= passingPercentage ? 'passed' : 'failed';
  } else if (exam.exam_type === 'mixed') {
    // Check if there are written questions
    const hasWrittenQuestions = questions.some(q => q.question_type === 'written');
    if (!hasWrittenQuestions) {
      status = percentage >= passingPercentage ? 'passed' : 'failed';
    }
  }

  // Format answers
  const formattedAnswers = Object.entries(answers).map(([index, answer]) => ({
    question_index: parseInt(index),
    answer: answer,
    correct: questions[index]?.correct_answer ? answer === questions[index].correct_answer : null,
  }));

  const result = await prisma.examResult.create({
    data: {
      exam_id: examId,
      exam_title: exam.title,
      student_name: studentName,
      student_email: studentEmail,
      score,
      total_marks: totalMarks,
      percentage,
      status,
      answers: formattedAnswers,
      time_taken_minutes: timeTakenMinutes,
      completed_date: new Date(),
    },
  });

  return result;
};

export const updateExamResult = async (resultId, data) => {
  const result = await prisma.examResult.findUnique({
    where: { id: resultId },
  });

  if (!result) {
    throw new NotFoundError('Exam result');
  }

  const updateData = {};

  if (data.score !== undefined) {
    updateData.score = data.score;
    // Recalculate percentage
    updateData.percentage = (data.score / result.total_marks) * 100;
  }
  if (data.status !== undefined) updateData.status = data.status;
  if (data.answers !== undefined) updateData.answers = data.answers;

  const updatedResult = await prisma.examResult.update({
    where: { id: resultId },
    data: updateData,
  });

  return updatedResult;
};

export const getExamStats = async (examId) => {
  const results = await prisma.examResult.findMany({
    where: { exam_id: examId },
  });

  const totalStudents = results.length;
  const avgScore = totalStudents > 0
    ? results.reduce((sum, r) => sum + parseFloat(r.percentage), 0) / totalStudents
    : 0;
  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;
  const pendingReview = results.filter(r => r.status === 'pending_review').length;

  return {
    total_students: totalStudents,
    average_score: avgScore.toFixed(2),
    passed: passedCount,
    failed: failedCount,
    pending_review: pendingReview,
  };
};

