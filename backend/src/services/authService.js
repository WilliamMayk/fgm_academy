import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import prisma from '../config/database.js';
import { AuthenticationError, ValidationError, NotFoundError } from '../utils/errors.js';

export const hashPassword = async (password) => {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

export const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );

  return { accessToken, refreshToken };
};

export const register = async (email, password, fullName) => {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ValidationError('Email already registered');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password_hash: passwordHash,
      full_name: fullName,
      role: 'user',
    },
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
      created_date: true,
    },
  });

  const { accessToken, refreshToken } = generateTokens(user.id);

  return {
    user,
    accessToken,
    refreshToken,
  };
};

export const login = async (email, password) => {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Check password
  const isPasswordValid = await comparePassword(password, user.password_hash);

  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id);

  // Return user data (without password)
  const userData = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    school: user.school,
    batch_id: user.batch_id,
    batch_name: user.batch_name,
    approval_status: user.approval_status,
    program_status: user.program_status,
  };

  return {
    user: userData,
    accessToken,
    refreshToken,
  };
};

export const refreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, config.jwt.refreshSecret);

    if (decoded.type !== 'refresh') {
      throw new AuthenticationError('Invalid refresh token');
    }

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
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
      },
    });

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id);

    return {
      user,
      accessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }
};

export const getCurrentUser = async (userId) => {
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

