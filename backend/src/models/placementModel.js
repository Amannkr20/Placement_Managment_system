'use strict';

const db = require('../config/db');

/**
 * Get all placement records with optional filters.
 * @param {{ student_id?: number, company_id?: number, department_id?: number }} filters
 */
async function getAllPlacements(filters = {}) {
  let sql = `
    SELECT pr.*,
           s.full_name AS student_name, s.enrollment_number,
           c.name AS company_name,
           d.name AS department_name
    FROM placement_records pr
    JOIN students s ON pr.student_id = s.id
    JOIN companies c ON pr.company_id = c.id
    LEFT JOIN departments d ON s.department_id = d.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.student_id) {
    sql += ' AND pr.student_id = ?';
    params.push(filters.student_id);
  }
  if (filters.company_id) {
    sql += ' AND pr.company_id = ?';
    params.push(filters.company_id);
  }
  if (filters.department_id) {
    sql += ' AND s.department_id = ?';
    params.push(filters.department_id);
  }

  sql += ' ORDER BY pr.created_at DESC';
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Get a single placement record by id.
 */
async function getPlacementById(id) {
  const [rows] = await db.query(
    `SELECT pr.*,
            s.full_name AS student_name, s.enrollment_number,
            c.name AS company_name,
            d.name AS department_name
     FROM placement_records pr
     JOIN students s ON pr.student_id = s.id
     JOIN companies c ON pr.company_id = c.id
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE pr.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Get placements for a specific student.
 */
async function getPlacementsByStudentId(studentId) {
  const [rows] = await db.query(
    `SELECT pr.*, c.name AS company_name
     FROM placement_records pr
     JOIN companies c ON pr.company_id = c.id
     WHERE pr.student_id = ?
     ORDER BY pr.created_at DESC`,
    [studentId]
  );
  return rows;
}

/**
 * Update a placement record (admin only).
 * Editable fields: designation, ctc_lpa, offer_status, joining_date, selection_date.
 */
async function updatePlacement(id, data) {
  const fields = [];
  const params = [];

  const allowed = ['designation', 'ctc_lpa', 'offer_status', 'joining_date', 'selection_date'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }

  if (fields.length === 0) return null;

  params.push(id);
  const [result] = await db.query(
    `UPDATE placement_records SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows;
}

/**
 * Student accepts or rejects an offer.
 * Updates placement_records and students table atomically.
 */
async function acceptOffer(placementId, userId) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [records] = await connection.query(
      `SELECT student_id FROM placement_records WHERE id = ? FOR UPDATE`,
      [placementId]
    );

    if (!records.length) {
      await connection.rollback();
      return { success: 0, message: 'Placement record not found.' };
    }

    const studentId = records[0].student_id;

    await connection.query(
      `UPDATE placement_records SET offer_status = 'accepted', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [placementId]
    );

    await connection.query(
      `UPDATE students SET is_placed = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [studentId]
    );

    await connection.query(
      `INSERT INTO audit_logs (performed_by, action, table_name, record_id, new_values)
       VALUES (?, 'UPDATE', 'placement_records', ?, ?)`,
      [userId, placementId, JSON.stringify({ offer_status: 'accepted' })]
    );

    await connection.commit();
    return { success: 1, message: 'Offer accepted successfully and marked as placed.' };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllPlacements,
  getPlacementById,
  getPlacementsByStudentId,
  updatePlacement,
  acceptOffer,
};
