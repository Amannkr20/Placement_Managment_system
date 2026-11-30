'use strict';

const express = require('express');
const {
  getSummaryCtrl,
  getDeptStatsCtrl,
  getCompanyStatsCtrl,
} = require('../controllers/dashboardController');
const { getAllApplications } = require('../models/applicationModel');
const { authenticate, authorize } = require('../middleware/auth');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.use(authenticate);

router.get('/summary', authorize('admin', 'placement_officer'), getSummaryCtrl);
router.get('/dept-stats', authorize('admin', 'placement_officer'), getDeptStatsCtrl);
router.get('/departments', authorize('admin', 'placement_officer'), getDeptStatsCtrl);
router.get('/company-stats', authorize('admin', 'placement_officer'), getCompanyStatsCtrl);
router.get('/companies', authorize('admin', 'placement_officer'), getCompanyStatsCtrl);

router.get('/recent-applications', authorize('admin', 'placement_officer'), async (req, res, next) => {
  try {
    const all = await getAllApplications();
    const recent = all.slice(0, 10);
    return successResponse(res, recent, 'Recent applications retrieved.');
  } catch (err) {
    next(err);
  }
});

module.exports = router;

