'use strict';

const db = require('../config/db');

/**
 * Get all notifications for a user, ordered newest first.
 */
async function getNotificationsByUserId(userId) {
  const [rows] = await db.execute(
    `SELECT * FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

/**
 * Mark a specific notification as read (must belong to user).
 */
async function markAsRead(id, userId) {
  const [result] = await db.execute(
    `UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return result.affectedRows;
}

/**
 * Mark all notifications as read for a user.
 */
async function markAllAsRead(userId) {
  const [result] = await db.execute(
    `UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0`,
    [userId]
  );
  return result.affectedRows;
}

/**
 * Create a single notification.
 */
async function createNotification(userId, title, message, type = 'info') {
  const [result] = await db.execute(
    `INSERT INTO notifications (user_id, title, message, type)
     VALUES (?, ?, ?, ?)`,
    [userId, title, message, type]
  );
  return result.insertId;
}

/**
 * Create notifications for multiple users in a batch.
 * @param {number[]} userIds
 */
async function createBulkNotifications(userIds, title, message, type = 'info') {
  if (!userIds || userIds.length === 0) return 0;

  const sql = `
    INSERT INTO notifications (user_id, title, message, type)
    VALUES (?, ?, ?, ?)
  `;

  let created = 0;
  for (const userId of userIds) {
    const [result] = await db.execute(sql, [userId, title, message, type]);
    created += result.affectedRows;
  }
  return created;
}

module.exports = {
  getNotificationsByUserId,
  markAsRead,
  markAllAsRead,
  createNotification,
  createBulkNotifications,
};
