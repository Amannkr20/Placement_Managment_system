'use strict';

const db = require('../config/db');

async function getAllSkills() {
  const [rows] = await db.execute(`SELECT * FROM skills ORDER BY name ASC`);
  return rows;
}

module.exports = { getAllSkills };
