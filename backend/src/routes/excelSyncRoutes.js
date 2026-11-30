'use strict';

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { syncToExcelOnline } = require('../services/excelSyncService');

/**
 * GET /api/excel-sync/status
 * Check sync status and whether webhook URL is configured
 */
router.get('/status', (req, res) => {
  const configured = !!process.env.EXCEL_SYNC_WEBHOOK_URL;
  return res.json({
    success: true,
    configured,
    webhook_url_set: configured ? 'Configured' : 'Not Configured (add EXCEL_SYNC_WEBHOOK_URL to backend/.env)',
  });
});

/**
 * GET /api/excel-sync/export/:table
 * Returns current snapshot of any table as JSON / CSV data ready for Excel consumption
 */
router.get('/export/:table', async (req, res) => {
  try {
    const allowedTables = ['students', 'companies', 'job_openings', 'applications', 'placement_records'];
    const tableName = req.params.table;

    if (!allowedTables.includes(tableName)) {
      return res.status(400).json({ success: false, message: 'Invalid table name requested.' });
    }

    const [rows] = await db.query(`SELECT * FROM ?? ORDER BY id DESC`, [tableName]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/excel-sync/test
 * Sends a test trigger event to the configured Excel webhook
 */
router.post('/test', async (req, res) => {
  try {
    const testData = {
      test: true,
      message: 'Test synchronization ping from Placement Management System',
      time: new Date().toISOString(),
    };
    await syncToExcelOnline('TEST', 'test_connection', testData);
    return res.json({
      success: true,
      message: 'Test event dispatched to EXCEL_SYNC_WEBHOOK_URL.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
