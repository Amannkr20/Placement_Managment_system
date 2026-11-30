'use strict';

const db = require('../config/db');

async function getAllDepartments() {
  const [rows] = await db.execute(`SELECT * FROM departments ORDER BY name ASC`);
  return rows;
}

async function getDepartmentById(id) {
  const [rows] = await db.execute(`SELECT * FROM departments WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

module.exports = { getAllDepartments, getDepartmentById };
