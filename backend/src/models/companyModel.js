'use strict';

const db = require('../config/db');

/**
 * Get all companies with optional filters.
 * @param {{ is_verified?: boolean }} filters
 */
async function getAllCompanies(filters = {}) {
  let sql = `SELECT * FROM companies WHERE 1=1`;
  const params = [];

  if (filters.is_verified !== undefined && filters.is_verified !== '') {
    sql += ' AND is_verified = ?';
    params.push(filters.is_verified ? 1 : 0);
  }

  sql += ' ORDER BY name ASC';
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Get a single company by id.
 */
async function getCompanyById(id) {
  const [rows] = await db.query(
    `SELECT * FROM companies WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Create a company.
 */
async function createCompany(data) {
  const { name, industry, location, website, description, user_id, is_verified = 0 } = data;
  const [result] = await db.query(
    `INSERT INTO companies (name, industry, location, website, description, user_id, is_verified)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      industry || null,
      location || null,
      website || null,
      description || null,
      user_id || null,
      is_verified ? 1 : 0,
    ]
  );
  return result.insertId;
}

/**
 * Update a company.
 */
async function updateCompany(id, data) {
  const fields = [];
  const params = [];

  const allowed = ['name', 'industry', 'location', 'website', 'description', 'is_verified'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(key === 'is_verified' ? (data[key] ? 1 : 0) : data[key]);
    }
  }

  if (fields.length === 0) return null;

  params.push(id);
  const [result] = await db.query(
    `UPDATE companies SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows;
}

/**
 * Approve a company.
 */
async function approveCompany(id) {
  const [result] = await db.query(
    `UPDATE companies SET is_verified = 1 WHERE id = ?`,
    [id]
  );
  return result.affectedRows;
}

/**
 * Delete a company.
 */
async function deleteCompany(id) {
  const [result] = await db.query(`DELETE FROM companies WHERE id = ?`, [id]);
  return result.affectedRows;
}

module.exports = {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  approveCompany,
  deleteCompany,
};
