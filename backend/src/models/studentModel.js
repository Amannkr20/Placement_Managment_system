'use strict';

const db = require('../config/db');

/**
 * Get all students with optional filters.
 * @param {{ department_id?: number, is_placed?: boolean, search?: string }} filters
 */
async function getAllStudents(filters = {}) {
  let sql = `
    SELECT s.*, d.name AS department_name, d.code AS department_code,
           u.email, u.is_active, u.is_approved
    FROM students s
    LEFT JOIN departments d ON s.department_id = d.id
    LEFT JOIN users u ON s.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.department_id !== undefined && filters.department_id !== '') {
    sql += ' AND s.department_id = ?';
    params.push(filters.department_id);
  }
  if (filters.is_placed !== undefined && filters.is_placed !== '') {
    sql += ' AND s.is_placed = ?';
    params.push(filters.is_placed ? 1 : 0);
  }
  if (filters.search) {
    sql += ' AND (s.full_name LIKE ? OR s.enrollment_number LIKE ?)';
    const like = `%${filters.search}%`;
    params.push(like, like);
  }

  sql += ' ORDER BY s.id DESC';
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Get a single student by id, joined with department and user.
 */
async function getStudentById(id) {
  const [rows] = await db.query(
    `SELECT s.*, d.name AS department_name, d.code AS department_code,
            u.email, u.is_active, u.is_approved
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Get a student record by their user_id.
 */
async function getStudentByUserId(userId) {
  const [rows] = await db.query(
    `SELECT s.*, d.name AS department_name, d.code AS department_code
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE s.user_id = ?
     LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

/**
 * Create a student record.
 */
async function createStudent(data) {
  const {
    user_id,
    full_name,
    enrollment_number,
    phone,
    department_id,
    semester = 8,
    cgpa = 0.0,
    resume_path = null,
    is_eligible = 1,
    is_placed = 0,
  } = data;

  const [result] = await db.query(
    `INSERT INTO students
       (user_id, full_name, enrollment_number, phone, department_id, semester, cgpa, resume_path, is_eligible, is_placed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user_id,
      full_name,
      enrollment_number,
      phone || null,
      department_id,
      semester,
      cgpa,
      resume_path || null,
      is_eligible ? 1 : 0,
      is_placed ? 1 : 0,
    ]
  );
  return result.insertId;
}

/**
 * Update a student record.
 */
async function updateStudent(id, data) {
  const fields = [];
  const params = [];

  const allowed = [
    'full_name',
    'enrollment_number',
    'phone',
    'department_id',
    'semester',
    'cgpa',
    'resume_path',
    'is_eligible',
    'is_placed',
  ];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }

  if (fields.length === 0) return null;

  params.push(id);
  const [result] = await db.query(
    `UPDATE students SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows;
}

/**
 * Update resume path for a student.
 */
async function updateResumePathById(id, resumePath) {
  const [result] = await db.query(
    `UPDATE students SET resume_path = ? WHERE id = ?`,
    [resumePath, id]
  );
  return result.affectedRows;
}

/**
 * Delete a student.
 */
async function deleteStudent(id) {
  const [result] = await db.query(`DELETE FROM students WHERE id = ?`, [id]);
  return result.affectedRows;
}

/**
 * Bulk insert student users + student records.
 */
async function bulkCreateStudents(students) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const inserted = [];
    for (const s of students) {
      const [uRes] = await connection.query(
        `INSERT IGNORE INTO users (email, password_hash, role_id, is_active, is_approved)
         VALUES (?, ?, 3, 1, 1)`,
        [s.email, s.password_hash || '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewFHBHGZw0MHfMoS']
      );

      let userId = uRes.insertId;
      if (!userId) {
        const [uExisting] = await connection.query(`SELECT id FROM users WHERE email = ?`, [s.email]);
        if (uExisting.length) userId = uExisting[0].id;
      }

      if (userId) {
        await connection.query(
          `INSERT INTO students
             (user_id, enrollment_number, full_name, phone, department_id, semester, cgpa, is_eligible, is_placed)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
           ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), cgpa = VALUES(cgpa)`,
          [
            userId,
            s.enrollment_number,
            s.full_name,
            s.phone || null,
            s.department_id || 1,
            s.semester || 8,
            s.cgpa || 7.0,
          ]
        );
        inserted.push(s.enrollment_number);
      }
    }

    await connection.commit();
    return inserted;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllStudents,
  getStudentById,
  getStudentByUserId,
  createStudent,
  updateStudent,
  updateResumePathById,
  deleteStudent,
  bulkCreateStudents,
};
