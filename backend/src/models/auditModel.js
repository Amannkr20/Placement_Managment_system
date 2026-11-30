'use strict';

const db = require('../config/db');

/**
 * Get audit logs with optional filters and pagination.
 * @param {{ table_name?: string, action?: string, page?: number, limit?: number }} filters
 */
async function getAuditLogs(filters = {}) {
  const page = parseInt(filters.page, 10) || 1;
  const limit = parseInt(filters.limit, 10) || 50;
  const offset = (page - 1) * limit;

  let sql = `
    SELECT al.*, u.email AS performed_by_email
    FROM audit_logs al
    LEFT JOIN users u ON al.performed_by = u.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.table_name) {
    sql += ' AND al.table_name = ?';
    params.push(filters.table_name);
  }
  if (filters.action) {
    sql += ' AND al.action = ?';
    params.push(filters.action);
  }

  // Count query
  let countSql = `SELECT COUNT(*) AS total FROM audit_logs WHERE 1=1`;
  const countParams = [];
  if (filters.table_name) {
    countSql += ' AND table_name = ?';
    countParams.push(filters.table_name);
  }
  if (filters.action) {
    countSql += ' AND action = ?';
    countParams.push(filters.action);
  }

  sql += ' ORDER BY al.performed_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const [[{ total }]] = await db.query(countSql, countParams);
  const [rows] = await db.query(sql, params);

  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    logs: rows,
  };
}

module.exports = { getAuditLogs };
