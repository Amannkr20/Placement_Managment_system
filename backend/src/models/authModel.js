'use strict';

const db = require('../config/db');

/**
 * Find a user by email, including their role name.
 * @param {string} email
 */
async function findUserByEmail(email) {
  const [rows] = await db.execute(
    `SELECT u.id, u.email, u.password_hash, u.is_active, u.is_approved,
            r.id AS role_id, r.name AS role
     FROM users u
     JOIN roles r ON u.role_id = r.id
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

/**
 * Create a new user.
 * @param {string} email
 * @param {string} passwordHash
 * @param {number} roleId
 * @returns {number} insertId
 */
async function createUser(email, passwordHash, roleId) {
  const [result] = await db.execute(
    `INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)`,
    [email, passwordHash, roleId]
  );
  return result.insertId;
}

/**
 * Find a user by primary key, including their role name.
 * @param {number} id
 */
async function findUserById(id) {
  const [rows] = await db.execute(
    `SELECT u.id, u.email, u.is_active, u.is_approved, u.created_at,
            r.id AS role_id, r.name AS role
     FROM users u
     JOIN roles r ON u.role_id = r.id
     WHERE u.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { findUserByEmail, createUser, findUserById };
