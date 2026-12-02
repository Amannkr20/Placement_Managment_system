'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { findUserByEmail, createUser, findUserById } = require('../models/authModel');
const { createStudent, getStudentById } = require('../models/studentModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');
const { syncToExcelOnline } = require('../services/excelSyncService');
const db = require('../config/db');

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    if (!user.is_active) {
      return errorResponse(res, 'Account is deactivated. Contact administrator.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      roleId: user.role_id,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    await logAudit(db, user.id, 'LOGIN', 'users', user.id, null, { email: user.email });

    return successResponse(res, {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        roleId: user.role_id,
        is_approved: user.is_approved,
      },
    }, 'Login successful.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const {
      email,
      password,
      fullName,
      full_name,
      enrollmentNumber,
      enrollment_number,
      departmentId,
      department_id,
      semester,
      cgpa,
      phone,
    } = req.body;

    // Check for duplicate email
    const existing = await findUserByEmail(email);
    if (existing) {
      return errorResponse(res, 'Email is already registered.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create user with student role (role_id = 3)
    const userId = await createUser(email, passwordHash, 3);

    // Create accompanying student record
    const studentId = await createStudent({
      user_id: userId,
      full_name: fullName || full_name,
      enrollment_number: enrollmentNumber || enrollment_number,
      department_id: departmentId || department_id,
      semester: semester || 8,
      cgpa: cgpa ?? 0.0,
      phone: phone || null,
    });

    const createdStudent = await getStudentById(studentId);
    await logAudit(db, userId, 'REGISTER', 'users', userId, null, { email });
    syncToExcelOnline('INSERT', 'students', createdStudent).catch(() => {});

    return successResponse(
      res,
      { userId },
      'Registration successful. Please wait for admin approval.',
      201
    );
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
async function getMe(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await getStudentByUserId(user.id);
    }

    return successResponse(res, { ...user, profile }, 'User profile retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = { login, register, getMe };
