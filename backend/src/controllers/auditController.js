'use strict';

const { getAuditLogs } = require('../models/auditModel');
const { successResponse } = require('../utils/response');

async function getAuditLogsCtrl(req, res, next) {
  try {
    const filters = {
      table_name: req.query.table_name,
      action: req.query.action,
      page: req.query.page,
      limit: req.query.limit,
    };
    const data = await getAuditLogs(filters);
    return successResponse(res, data, 'Audit logs retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = { getAuditLogsCtrl };

