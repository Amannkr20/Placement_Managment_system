'use strict';

const db = require('../config/db');

/**
 * Get all applications with optional filters.
 * @param {{ status?: string, job_id?: number, student_id?: number }} filters
 */
async function getAllApplications(filters = {}) {
  let sql = `
    SELECT a.*,
           s.full_name AS student_name, s.enrollment_number, s.cgpa,
           d.name AS department_name,
           j.title AS job_title, j.job_type, j.salary_lpa,
           c.name AS company_name
    FROM applications a
    JOIN students s ON a.student_id = s.id
    JOIN job_openings j ON a.job_id = j.id
    JOIN companies c ON j.company_id = c.id
    LEFT JOIN departments d ON s.department_id = d.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.status) {
    sql += ' AND a.status = ?';
    params.push(filters.status);
  }
  if (filters.job_id) {
    sql += ' AND a.job_id = ?';
    params.push(filters.job_id);
  }
  if (filters.student_id) {
    sql += ' AND a.student_id = ?';
    params.push(filters.student_id);
  }

  sql += ' ORDER BY a.applied_at DESC';
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Get a single application by id.
 */
async function getApplicationById(id) {
  const [rows] = await db.query(
    `SELECT a.*,
            s.full_name AS student_name, s.enrollment_number, s.cgpa,
            j.title AS job_title, j.salary_lpa, j.job_type,
            c.name AS company_name
     FROM applications a
     JOIN students s ON a.student_id = s.id
     JOIN job_openings j ON a.job_id = j.id
     JOIN companies c ON j.company_id = c.id
     WHERE a.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Get all applications for a specific student.
 */
async function getApplicationsByStudentId(studentId) {
  const [rows] = await db.query(
    `SELECT a.*,
            j.title AS job_title, j.salary_lpa, j.job_type, j.location,
            c.name AS company_name
     FROM applications a
     JOIN job_openings j ON a.job_id = j.id
     JOIN companies c ON j.company_id = c.id
     WHERE a.student_id = ?
     ORDER BY a.applied_at DESC`,
    [studentId]
  );
  return rows;
}

/**
 * Submit an application with duplicate check and initial history record.
 */
async function submitApplication(studentId, jobId, userId) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      `SELECT id FROM applications WHERE student_id = ? AND job_id = ?`,
      [studentId, jobId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      return { success: 0, message: 'You have already applied for this job.' };
    }

    const [insertResult] = await connection.query(
      `INSERT INTO applications (student_id, job_id, status) VALUES (?, ?, 'applied')`,
      [studentId, jobId]
    );

    const appId = insertResult.insertId;

    await connection.query(
      `INSERT INTO application_status_history
         (application_id, old_status, new_status, changed_by, remarks)
       VALUES (?, NULL, 'applied', ?, 'Application submitted')`,
      [appId, userId || null]
    );

    await connection.commit();
    return { success: 1, message: 'Application submitted successfully.', appId };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Update application status and record history.
 */
async function updateApplicationStatus(id, newStatus, changedBy, remarks = null) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [currentRows] = await connection.query(
      `SELECT status FROM applications WHERE id = ? FOR UPDATE`,
      [id]
    );

    if (!currentRows.length) {
      await connection.rollback();
      return false;
    }

    const oldStatus = currentRows[0].status;

    await connection.query(
      `UPDATE applications SET status = ? WHERE id = ?`,
      [newStatus, id]
    );

    await connection.query(
      `INSERT INTO application_status_history
         (application_id, old_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?)`,
      [id, oldStatus, newStatus, changedBy, remarks || null]
    );

    await connection.commit();
    return true;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Withdraw an application — only the owning student may do this.
 */
async function withdrawApplication(id, studentId) {
  const [result] = await db.query(
    `UPDATE applications
     SET status = 'withdrawn'
     WHERE id = ? AND student_id = ? AND status NOT IN ('selected', 'rejected', 'withdrawn')`,
    [id, studentId]
  );
  return result.affectedRows;
}

/**
 * Get status history for a specific application.
 */
async function getStatusHistory(applicationId) {
  const [rows] = await db.query(
    `SELECT ash.*, u.email AS changed_by_email
     FROM application_status_history ash
     LEFT JOIN users u ON ash.changed_by = u.id
     WHERE ash.application_id = ?
     ORDER BY ash.changed_at ASC`,
    [applicationId]
  );
  return rows;
}

module.exports = {
  getAllApplications,
  getApplicationById,
  getApplicationsByStudentId,
  submitApplication,
  updateApplicationStatus,
  withdrawApplication,
  getStatusHistory,
};
