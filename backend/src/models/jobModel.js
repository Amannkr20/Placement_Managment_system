'use strict';

const db = require('../config/db');

/**
 * Get all jobs with optional filters; joins companies table.
 * @param {{ status?: string, company_id?: number }} filters
 */
async function getAllJobs(filters = {}) {
  let sql = `
    SELECT j.*, c.name AS company_name, c.industry, c.location AS company_location, c.is_verified AS company_verified
    FROM job_openings j
    JOIN companies c ON j.company_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.status) {
    sql += ' AND j.status = ?';
    params.push(filters.status);
  }
  if (filters.company_id) {
    sql += ' AND j.company_id = ?';
    params.push(filters.company_id);
  }

  sql += ' ORDER BY j.created_at DESC';
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Get eligible jobs for a student via stored procedure with query fallback.
 * @param {number} studentId
 */
async function getEligibleJobsForStudent(studentId) {
  try {
    const [rows] = await db.query(`CALL sp_get_eligible_jobs(?)`, [studentId]);
    return Array.isArray(rows[0]) ? rows[0] : rows;
  } catch (err) {
    console.warn('sp_get_eligible_jobs fallback query:', err.message);
    const [rows] = await db.query(
      `SELECT
         jo.id, jo.title, jo.job_type, jo.salary_lpa, jo.application_deadline,
         c.name AS company_name, c.location, jo.min_cgpa,
         (SELECT a.id FROM applications a WHERE a.student_id = ? AND a.job_id = jo.id LIMIT 1) AS already_applied_id
       FROM job_openings jo
       JOIN companies c ON jo.company_id = c.id
       WHERE jo.status = 'published'
         AND jo.min_cgpa <= (SELECT cgpa FROM students WHERE id = ?)
         AND (jo.application_deadline IS NULL OR jo.application_deadline >= CURDATE())
         AND jo.id IN (
           SELECT jed.job_id FROM job_eligible_departments jed
           WHERE jed.department_id = (SELECT department_id FROM students WHERE id = ?)
         )
       ORDER BY jo.created_at DESC`,
      [studentId, studentId, studentId]
    );
    return rows;
  }
}

/**
 * Get a single job by id with eligible departments and required skills.
 * @param {number} id
 */
async function getJobById(id) {
  const [jobRows] = await db.query(
    `SELECT j.*, c.name AS company_name, c.industry, c.website, c.location AS company_location,
            c.is_verified AS company_verified
     FROM job_openings j
     JOIN companies c ON j.company_id = c.id
     WHERE j.id = ?
     LIMIT 1`,
    [id]
  );

  if (!jobRows[0]) return null;

  const job = jobRows[0];

  const [deptRows] = await db.query(
    `SELECT d.id, d.name, d.code
     FROM job_eligible_departments jed
     JOIN departments d ON jed.department_id = d.id
     WHERE jed.job_id = ?`,
    [id]
  );

  const [skillRows] = await db.query(
    `SELECT s.id, s.name
     FROM job_required_skills jrs
     JOIN skills s ON jrs.skill_id = s.id
     WHERE jrs.job_id = ?`,
    [id]
  );

  job.eligible_departments = deptRows;
  job.required_skills = skillRows;

  return job;
}

/**
 * Create a job opening with eligible departments and required skills (transaction).
 */
async function createJob(data, eligibleDeptIds = [], requiredSkillIds = []) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const {
      company_id,
      title,
      description,
      location,
      job_type = 'full-time',
      min_cgpa = 0.0,
      salary_lpa,
      application_deadline,
      status = 'published',
      posted_by = null,
    } = data;

    const [result] = await connection.query(
      `INSERT INTO job_openings
         (company_id, title, description, location, job_type, min_cgpa, salary_lpa, application_deadline, status, posted_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        company_id,
        title,
        description || null,
        location || null,
        job_type === 'internship' ? 'internship' : 'full-time',
        min_cgpa || 0.0,
        salary_lpa || null,
        application_deadline || null,
        status || 'published',
        posted_by || null,
      ]
    );

    const jobId = result.insertId;

    if (eligibleDeptIds.length > 0) {
      for (const deptId of eligibleDeptIds) {
        await connection.query(
          `INSERT IGNORE INTO job_eligible_departments (job_id, department_id) VALUES (?, ?)`,
          [jobId, deptId]
        );
      }
    }

    if (requiredSkillIds.length > 0) {
      for (const skillId of requiredSkillIds) {
        await connection.query(
          `INSERT IGNORE INTO job_required_skills (job_id, skill_id) VALUES (?, ?)`,
          [jobId, skillId]
        );
      }
    }

    await connection.commit();
    return jobId;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Update a job opening.
 */
async function updateJob(id, data, eligibleDeptIds = null, requiredSkillIds = null) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const fields = [];
    const params = [];

    const allowed = [
      'company_id',
      'title',
      'description',
      'location',
      'job_type',
      'min_cgpa',
      'salary_lpa',
      'application_deadline',
      'status',
    ];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    }

    if (fields.length > 0) {
      params.push(id);
      await connection.query(
        `UPDATE job_openings SET ${fields.join(', ')} WHERE id = ?`,
        params
      );
    }

    if (eligibleDeptIds !== null) {
      await connection.query(`DELETE FROM job_eligible_departments WHERE job_id = ?`, [id]);
      for (const deptId of eligibleDeptIds) {
        await connection.query(
          `INSERT INTO job_eligible_departments (job_id, department_id) VALUES (?, ?)`,
          [id, deptId]
        );
      }
    }

    if (requiredSkillIds !== null) {
      await connection.query(`DELETE FROM job_required_skills WHERE job_id = ?`, [id]);
      for (const skillId of requiredSkillIds) {
        await connection.query(
          `INSERT INTO job_required_skills (job_id, skill_id) VALUES (?, ?)`,
          [id, skillId]
        );
      }
    }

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
 * Update just the status of a job opening.
 */
async function updateJobStatus(id, status) {
  const [result] = await db.query(
    `UPDATE job_openings SET status = ? WHERE id = ?`,
    [status, id]
  );
  return result.affectedRows;
}

/**
 * Delete a job opening.
 */
async function deleteJob(id) {
  const [result] = await db.query(`DELETE FROM job_openings WHERE id = ?`, [id]);
  return result.affectedRows;
}

module.exports = {
  getAllJobs,
  getEligibleJobsForStudent,
  getJobById,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
};
