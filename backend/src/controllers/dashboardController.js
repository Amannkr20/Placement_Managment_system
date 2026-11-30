'use strict';

const { getSummaryStats, getDeptStats, getCompanyStats } = require('../models/dashboardModel');
const { successResponse } = require('../utils/response');

/**
 * GET /api/dashboard/summary
 */
async function getSummaryCtrl(req, res, next) {
  try {
    const summary = await getSummaryStats();
    return successResponse(res, summary, 'Dashboard summary retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/dashboard/departments
 */
async function getDeptStatsCtrl(req, res, next) {
  try {
    const stats = await getDeptStats();
    return successResponse(res, stats, 'Department statistics retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/dashboard/companies
 */
async function getCompanyStatsCtrl(req, res, next) {
  try {
    const stats = await getCompanyStats();
    return successResponse(res, stats, 'Company statistics retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSummaryCtrl,
  getDeptStatsCtrl,
  getCompanyStatsCtrl,
};

