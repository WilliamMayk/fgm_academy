import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllAttendances = async (filters = {}, pagination = {}) => {
  const {
    student_email,
    school,
    session_date,
    date_from,
    date_to,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (student_email) where.student_email = student_email;
  if (school) where.school = school;
  if (session_date) {
    where.session_date = new Date(session_date);
  } else if (date_from || date_to) {
    where.session_date = {};
    if (date_from) where.session_date.gte = new Date(date_from);
    if (date_to) where.session_date.lte = new Date(date_to);
  }
  if (search) {
    where.OR = [
      { student_name: { contains: search, mode: 'insensitive' } },
      { student_email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [attendances, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.attendance.count({ where }),
  ]);

  return {
    attendances,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAttendanceById = async (attendanceId) => {
  const attendance = await prisma.attendance.findUnique({
    where: { id: attendanceId },
  });

  if (!attendance) {
    throw new NotFoundError('Attendance');
  }

  return attendance;
};

export const getTodayAttendance = async (studentEmail) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await prisma.attendance.findFirst({
    where: {
      student_email,
      session_date: today,
    },
    orderBy: { check_in_time: 'desc' },
  });

  return attendance;
};

export const getStudentAttendance = async (studentEmail, filters = {}, pagination = {}) => {
  return getAllAttendances({ ...filters, student_email: studentEmail }, pagination);
};

export const checkIn = async (data, studentEmail, studentName) => {
  // Check if already checked in today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existingAttendance = await prisma.attendance.findFirst({
    where: {
      student_email: studentEmail,
      session_date: today,
    },
  });

  if (existingAttendance && !existingAttendance.check_out_time) {
    throw new ValidationError('You are already checked in today');
  }

  const attendance = await prisma.attendance.create({
    data: {
      student_name: studentName,
      student_email: studentEmail,
      school: data.school,
      check_in_time: new Date(),
      latitude: data.latitude,
      longitude: data.longitude,
      location_address: data.location_address,
      session_date: today,
      photo_url: data.photo_url,
      created_by_id: data.user_id,
    },
  });

  return attendance;
};

export const checkOut = async (attendanceId, studentEmail) => {
  const attendance = await prisma.attendance.findUnique({
    where: { id: attendanceId },
  });

  if (!attendance) {
    throw new NotFoundError('Attendance');
  }

  if (attendance.student_email !== studentEmail) {
    throw new ValidationError('You can only check out your own attendance');
  }

  if (attendance.check_out_time) {
    throw new ValidationError('You are already checked out');
  }

  const updatedAttendance = await prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      check_out_time: new Date(),
    },
  });

  return updatedAttendance;
};

export const getAttendanceStats = async (filters = {}) => {
  const { school, date_from, date_to } = filters;

  const where = {};

  if (school) where.school = school;
  if (date_from || date_to) {
    where.session_date = {};
    if (date_from) where.session_date.gte = new Date(date_from);
    if (date_to) where.session_date.lte = new Date(date_to);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [total, todayCount, thisWeek] = await Promise.all([
    prisma.attendance.count({ where }),
    prisma.attendance.count({
      where: {
        ...where,
        session_date: today,
      },
    }),
    prisma.attendance.count({
      where: {
        ...where,
        session_date: {
          gte: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  return {
    total,
    today: todayCount,
    this_week: thisWeek,
  };
};

