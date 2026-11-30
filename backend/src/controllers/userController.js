'use strict';

const db = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');

/**
 * GET /api/users
 */
async function getAllUsersCtrl(req, res, next) {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.email, u.role_id, r.name AS role, u.is_active, u.is_approved, u.created_at, u.updated_at
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.id DESC
    `);
    return successResponse(res, rows, 'Users retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/users/:id/status
 */
async function updateUserStatusCtrl(req, res, next) {
  try {
    const { is_active, is_approved } = req.body;
    const updates = [];
    const params = [];

    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }
    if (is_approved !== undefined) {
      updates.push('is_approved = ?');
      params.push(is_approved ? 1 : 0);
    }

    if (!updates.length) {
      return errorResponse(res, 'No status changes provided.', 400);
    }

    params.push(req.params.id);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

    await logAudit(db, req.user.id, 'UPDATE', 'users', req.params.id, null, { is_active, is_approved });

    return successResponse(res, null, 'User status updated successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/users/:id/role
 */
async function updateUserRoleCtrl(req, res, next) {
  try {
    const { role_id } = req.body;
    if (!role_id) return errorResponse(res, 'role_id is required.', 400);

    await db.query(`UPDATE users SET role_id = ? WHERE id = ?`, [role_id, req.params.id]);

    await logAudit(db, req.user.id, 'UPDATE', 'users', req.params.id, null, { role_id });

    return successResponse(res, null, 'User role updated successfully.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllUsersCtrl,
  updateUserStatusCtrl,
  updateUserRoleCtrl,
};

