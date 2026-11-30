'use strict';

const bcrypt = require('bcryptjs');
const csvParser = require('csv-parser');
const fs = require('fs');
const { validationResult } = require('express-validator');
const db = require('../config/db');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  updateResumePathById,
  deleteStudent,
  bulkCreateStudents,
  getStudentByUserId,
} = require('../models/studentModel');
const { createUser, findUserByEmail } = require('../models/authModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');
const { syncToExcelOnline } = require('../services/excelSyncService');

/**
 * GET /api/students
 */
async function getAllStudentsCtrl(req, res, next) {
  try {
    const filters = {
      department_id: req.query.department_id,
      is_placed: req.query.is_placed !== undefined && req.query.is_placed !== '' ? req.query.is_placed === 'true' || req.query.is_placed === '1' : undefined,
      search: req.query.search,
    };
    const students = await getAllStudents(filters);
    return successResponse(res, students, 'Students retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/students/:id
 */
async function getStudentByIdCtrl(req, res, next) {
  try {
    let student;
    if (req.params.id === 'profile' || req.params.id === 'me') {
      student = await getStudentByUserId(req.user.id);
    } else {
      student = await getStudentById(req.params.id);
    }
    if (!student) return errorResponse(res, 'Student not found.', 404);
    return successResponse(res, student, 'Student retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/students
 * Admin manually creates a student
 */
async function createStudentCtrl(req, res, next) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const {
      email,
      password = 'Password@123',
      full_name,
      enrollment_number,
      phone,
      department_id,
      semester = 8,
      cgpa = 0.0,
      is_eligible = 1,
      is_placed = 0,
    } = req.body;

    if (!email || !full_name || !enrollment_number || !department_id) {
      return errorResponse(res, 'email, full_name, enrollment_number, and department_id are required.', 400);
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return errorResponse(res, 'A user with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [uRes] = await connection.query(
      `INSERT INTO users (email, password_hash, role_id, is_active, is_approved) VALUES (?, ?, 3, 1, 1)`,
      [email, passwordHash]
    );

    const userId = uRes.insertId;

    const [sRes] = await connection.query(
      `INSERT INTO students (user_id, enrollment_number, full_name, phone, department_id, semester, cgpa, is_eligible, is_placed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        enrollment_number,
        full_name,
        phone || null,
        department_id,
        semester,
        cgpa,
        is_eligible ? 1 : 0,
        is_placed ? 1 : 0,
      ]
    );

    await connection.commit();

    const created = await getStudentById(sRes.insertId);
    await logAudit(db, req.user.id, 'INSERT', 'students', sRes.insertId, null, created);
    syncToExcelOnline('INSERT', 'students', created).catch(() => {});

    return successResponse(res, created, 'Student created successfully.', 201);
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

/**
 * PUT /api/students/:id
 */
async function updateStudentCtrl(req, res, next) {
  try {
    let studentId = req.params.id;
    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student) return errorResponse(res, 'Student profile not found.', 404);
      studentId = student.id;
    }

    const existing = await getStudentById(studentId);
    if (!existing) return errorResponse(res, 'Student not found.', 404);

    await updateStudent(studentId, req.body);
    await logAudit(db, req.user.id, 'UPDATE', 'students', studentId, existing, req.body);

    const updated = await getStudentById(studentId);
    syncToExcelOnline('UPDATE', 'students', updated).catch(() => {});
    return successResponse(res, updated, 'Student profile updated successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/students/:id/resume
 */
async function uploadResumeCtrl(req, res, next) {
  try {
    if (!req.file) return errorResponse(res, 'No resume file uploaded.', 400);

    let studentId = req.params.id;
    if (req.user.role === 'student' || studentId === 'me') {
      const student = await getStudentByUserId(req.user.id);
      if (!student) return errorResponse(res, 'Student profile not found.', 404);
      studentId = student.id;
    }

    const resumePath = `/uploads/${req.file.filename}`;
    await updateResumePathById(studentId, resumePath);

    await logAudit(db, req.user.id, 'UPDATE', 'students', studentId, null, { resume_path: resumePath });

    return successResponse(res, { resume_path: resumePath }, 'Resume uploaded successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/students/:id
 */
async function deleteStudentCtrl(req, res, next) {
  try {
    const existing = await getStudentById(req.params.id);
    if (!existing) return errorResponse(res, 'Student not found.', 404);

    await deleteStudent(req.params.id);
    await logAudit(db, req.user.id, 'DELETE', 'students', req.params.id, existing, null);
    syncToExcelOnline('DELETE', 'students', { id: req.params.id, ...existing }).catch(() => {});

    return successResponse(res, null, 'Student deleted successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/students/import
 */
async function importStudentsCSV(req, res, next) {
  try {
    if (!req.file) return errorResponse(res, 'No CSV file uploaded.', 400);

    const results = [];
    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csvParser())
        .on('data', (row) => results.push(row))
        .on('error', reject)
        .on('end', resolve);
    });

    fs.unlink(req.file.path, () => {});

    if (results.length === 0) {
      return errorResponse(res, 'CSV file is empty or malformed.', 400);
    }

    const studentsToInsert = [];
    const defaultHash = await bcrypt.hash('Password@123', 12);

    for (const row of results) {
      const email = row.email || row.Email;
      const full_name = row.full_name || row.Name || row.name;
      const enrollment_number = row.enrollment_number || row.Enrollment || row.enrollment;
      const department_id = row.department_id || row.dept_id || 1;
      const semester = row.semester || 8;
      const cgpa = row.cgpa || row.CGPA || 7.0;
      const phone = row.phone || row.Phone || null;

      if (email && full_name && enrollment_number) {
        studentsToInsert.push({
          email: email.trim(),
          password_hash: defaultHash,
          full_name: full_name.trim(),
          enrollment_number: enrollment_number.trim(),
          department_id: parseInt(department_id, 10) || 1,
          semester: parseInt(semester, 10) || 8,
          cgpa: parseFloat(cgpa) || 7.0,
          phone: phone ? phone.trim() : null,
        });
      }
    }

    const inserted = await bulkCreateStudents(studentsToInsert);
    await logAudit(db, req.user.id, 'BULK_INSERT', 'students', null, null, { count: inserted.length });

    return successResponse(res, { count: inserted.length, inserted }, 'CSV Import successful.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllStudentsCtrl,
  getStudentByIdCtrl,
  createStudentCtrl,
  updateStudentCtrl,
  uploadResumeCtrl,
  deleteStudentCtrl,
  importStudentsCSV,
};
