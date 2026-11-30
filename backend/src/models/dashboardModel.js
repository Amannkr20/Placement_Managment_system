'use strict';

const db = require('../config/db');

/**
 * Get high-level dashboard summary stats via stored procedure (with query fallback).
 */
async function getSummaryStats() {
  try {
    const [rows] = await db.query(`CALL sp_dashboard_summary()`);
    if (rows && rows[0]) {
      return Array.isArray(rows[0]) ? rows[0][0] : rows[0];
    }
  } catch (err) {
    console.warn('sp_dashboard_summary fallback query:', err.message);
  }

  // Fallback direct query
  const [rows] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM students) AS total_students,
      (SELECT COUNT(*) FROM students WHERE is_placed = 1) AS placed_students,
      (SELECT COUNT(*) FROM companies WHERE is_verified = 1) AS verified_companies,
      (SELECT COUNT(*) FROM job_openings WHERE status = 'published') AS active_jobs,
      (SELECT COUNT(*) FROM applications) AS total_applications,
      (SELECT COUNT(*) FROM applications WHERE status = 'selected') AS selected_applications,
      (SELECT ROUND(AVG(ctc_lpa), 2) FROM placement_records WHERE offer_status = 'accepted') AS avg_package,
      (SELECT MAX(ctc_lpa) FROM placement_records WHERE offer_status = 'accepted') AS highest_package,
      (SELECT MIN(ctc_lpa) FROM placement_records WHERE offer_status = 'accepted' AND ctc_lpa > 0) AS lowest_package,
      ROUND(
        (SELECT COUNT(*) FROM students WHERE is_placed = 1) * 100.0
        / NULLIF((SELECT COUNT(*) FROM students), 0), 2
      ) AS placement_percentage
  `);
  return rows[0] || {};
}

/**
 * Get department-level placement statistics from view or direct query.
 */
async function getDeptStats() {
  try {
    const [rows] = await db.query(`SELECT * FROM vw_dept_placement_stats`);
    return rows;
  } catch (err) {
    const [rows] = await db.query(`
      SELECT
        d.id AS department_id,
        d.name AS department,
        COUNT(DISTINCT s.id) AS total_students,
        COUNT(DISTINCT CASE WHEN s.is_placed = 1 THEN s.id END) AS placed_students,
        ROUND(
          COUNT(DISTINCT CASE WHEN s.is_placed = 1 THEN s.id END) * 100.0
          / NULLIF(COUNT(DISTINCT s.id), 0), 2
        ) AS placement_percentage,
        COALESCE(AVG(pr.ctc_lpa), 0) AS avg_ctc_lpa,
        COALESCE(MAX(pr.ctc_lpa), 0) AS max_ctc_lpa
      FROM departments d
      LEFT JOIN students s ON s.department_id = d.id
      LEFT JOIN placement_records pr ON pr.student_id = s.id AND pr.offer_status = 'accepted'
      GROUP BY d.id, d.name
    `);
    return rows;
  }
}

/**
 * Get company-level recruitment statistics from view or direct query.
 */
async function getCompanyStats() {
  try {
    const [rows] = await db.query(`SELECT * FROM vw_company_recruitment_stats`);
    return rows;
  } catch (err) {
    const [rows] = await db.query(`
      SELECT
        c.id AS company_id,
        c.name AS company_name,
        COUNT(DISTINCT jo.id) AS total_jobs_posted,
        COUNT(DISTINCT a.id) AS total_applications,
        COUNT(DISTINCT pr.id) AS total_placements,
        COALESCE(AVG(pr.ctc_lpa), 0) AS avg_package_lpa,
        COALESCE(MAX(pr.ctc_lpa), 0) AS max_package_lpa
      FROM companies c
      LEFT JOIN job_openings jo ON jo.company_id = c.id
      LEFT JOIN applications a ON a.job_id = jo.id
      LEFT JOIN placement_records pr ON pr.company_id = c.id
      GROUP BY c.id, c.name
    `);
    return rows;
  }
}

module.exports = { getSummaryStats, getDeptStats, getCompanyStats };
