'use strict';

/**
 * Automated Database Setup Script for Windows / Mac / Linux
 * Reads database/*.sql and executes them in the correct order.
 * Run with: node setup-db.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
};

const SQL_FILES = [
  '../database/schema.sql',
  '../database/views.sql',
  '../database/procedures.sql',
  '../database/triggers.sql',
  '../database/seed.sql',
];

async function setup() {
  console.log('🔄 Connecting to MySQL server on ' + DB_CONFIG.host + ':' + DB_CONFIG.port + ' (user: ' + DB_CONFIG.user + ')...');

  let connection;
  try {
    connection = await mysql.createConnection(DB_CONFIG);
    console.log('✅ Connected to MySQL successfully!');
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.log('\n💡 Hint: Check your MySQL password in backend/.env (DB_PASSWORD=...)');
    console.log('Make sure MySQL Server is started on port 3306.');
    process.exit(1);
  }

  for (const relPath of SQL_FILES) {
    const fullPath = path.resolve(__dirname, relPath);
    console.log('\n📄 Executing ' + path.basename(relPath) + '...');
    try {
      const sql = fs.readFileSync(fullPath, 'utf8');
      await connection.query(sql);
      console.log('✅ ' + path.basename(relPath) + ' executed successfully.');
    } catch (err) {
      console.error('❌ Error executing ' + path.basename(relPath) + ':', err.message);
      await connection.end();
      process.exit(1);
    }
  }

  console.log('\n🎉 ALL DATABASE TABLES, VIEWS, PROCEDURES, TRIGGERS & SEED DATA LOADED SUCCESSFULLY!');
  await connection.end();
}

setup();

