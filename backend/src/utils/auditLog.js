'use strict';

/**
 * Insert an audit log record.
 *
 * @param {import('mysql2/promise').Pool} db - mysql2 pool
 * @param {number} performedBy - user_id of the actor
 * @param {string} action - e.g. 'INSERT', 'UPDATE', 'DELETE'
 * @param {string} tableName - name of the affected table
 * @param {number|null} recordId - primary key of the affected record
 * @param {object|null} oldValues - snapshot before change
 * @param {object|null} newValues - snapshot after change
 */
async function logAudit(db, performedBy, action, tableName, recordId, oldValues, newValues) {
  try {
    const sql = `
      INSERT INTO audit_logs
        (performed_by, action, table_name, record_id, old_values, new_values)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await db.execute(sql, [
      performedBy || null,
      action,
      tableName,
      recordId || null,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null,
    ]);
  } catch (err) {
    // Audit failures must not crash main request flow
    console.error('[AuditLog] Failed to write audit log:', err.message);
  }
}

module.exports = { logAudit };
