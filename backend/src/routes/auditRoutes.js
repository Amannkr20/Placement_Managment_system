'use strict';

const express = require('express');
const { getAuditLogsCtrl } = require('../controllers/auditController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', getAuditLogsCtrl);

module.exports = router;

