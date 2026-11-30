'use strict';

const { validationResult } = require('express-validator');
const db = require('../config/db');
const {
  getAllCompanies, getCompanyById, createCompany,
  updateCompany, approveCompany, deleteCompany,
} = require('../models/companyModel');
const { createNotification } = require('../models/notificationModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');
const { syncToExcelOnline } = require('../services/excelSyncService');

/**
 * GET /api/companies
 */
async function getAllCompaniesCtrl(req, res, next) {
  try {
    const filters = {
      is_verified: req.query.is_verified !== undefined
        ? req.query.is_verified === 'true'
        : undefined,
    };
    const companies = await getAllCompanies(filters);
    return successResponse(res, companies, 'Companies retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/companies/:id
 */
async function getCompanyByIdCtrl(req, res, next) {
  try {
    const company = await getCompanyById(req.params.id);
    if (!company) return errorResponse(res, 'Company not found.', 404);
    return successResponse(res, company, 'Company retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/companies
 * Admin only.
 */
async function createCompanyCtrl(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const companyId = await createCompany(req.body);
    await logAudit(db, req.user.id, 'INSERT', 'companies', companyId, null, req.body);
    syncToExcelOnline('INSERT', 'companies', { id: companyId, ...req.body }).catch(() => {});

    return successResponse(res, { companyId }, 'Company created.', 201);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/companies/:id
 */
async function updateCompanyCtrl(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const existing = await getCompanyById(req.params.id);
    if (!existing) return errorResponse(res, 'Company not found.', 404);

    const affected = await updateCompany(req.params.id, req.body);
    await logAudit(db, req.user.id, 'UPDATE', 'companies', req.params.id, existing, req.body);

    return successResponse(res, { affected }, 'Company updated.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/companies/:id/approve
 * Admin only — verifies company and notifies relevant users.
 */
async function approveCompanyCtrl(req, res, next) {
  try {
    const company = await getCompanyById(req.params.id);
    if (!company) return errorResponse(res, 'Company not found.', 404);
    if (company.is_verified) return errorResponse(res, 'Company is already verified.', 400);

    await approveCompany(req.params.id);
    await logAudit(db, req.user.id, 'APPROVE', 'companies', req.params.id, { is_verified: 0 }, { is_verified: 1 });

    // Notify admin who approved (self-notification as confirmation)
    await createNotification(
      req.user.id,
      'Company Approved',
      `You approved the company: ${company.name}.`,
      'info'
    );

    return successResponse(res, null, `Company "${company.name}" approved successfully.`);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/companies/:id
 * Admin only.
 */
async function deleteCompanyCtrl(req, res, next) {
  try {
    const existing = await getCompanyById(req.params.id);
    if (!existing) return errorResponse(res, 'Company not found.', 404);

    await deleteCompany(req.params.id);
    await logAudit(db, req.user.id, 'DELETE', 'companies', req.params.id, existing, null);
    syncToExcelOnline('DELETE', 'companies', { id: req.params.id, ...existing }).catch(() => {});

    return successResponse(res, null, 'Company deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllCompanies: getAllCompaniesCtrl,
  getCompanyById: getCompanyByIdCtrl,
  createCompany: createCompanyCtrl,
  updateCompany: updateCompanyCtrl,
  approveCompany: approveCompanyCtrl,
  deleteCompany: deleteCompanyCtrl,
  getAllCompaniesCtrl,
  getCompanyByIdCtrl,
  createCompanyCtrl,
  updateCompanyCtrl,
  approveCompanyCtrl,
  deleteCompanyCtrl,
};
