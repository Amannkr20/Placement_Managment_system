'use strict';

const {
  getAllPlacements,
  getPlacementById,
  getPlacementsByStudentId,
  updatePlacement,
  acceptOffer,
} = require('../models/placementModel');
const { getStudentByUserId } = require('../models/studentModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');
const db = require('../config/db');

/**
 * GET /api/placements
 */
async function getAllPlacementsCtrl(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student) return errorResponse(res, 'Student profile not found.', 404);
      const records = await getPlacementsByStudentId(student.id);
      return successResponse(res, records, 'Placement records retrieved.');
    }

    const filters = {
      student_id: req.query.student_id,
      company_id: req.query.company_id,
      department_id: req.query.department_id,
    };
    const records = await getAllPlacements(filters);
    return successResponse(res, records, 'Placement records retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/placements/:id
 */
async function getPlacementByIdCtrl(req, res, next) {
  try {
    const record = await getPlacementById(req.params.id);
    if (!record) return errorResponse(res, 'Placement record not found.', 404);

    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student || record.student_id !== student.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
    }

    return successResponse(res, record, 'Placement record retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/placements/:id
 * Admin updates designation, ctc_lpa, offer_status, etc.
 */
async function updatePlacementCtrl(req, res, next) {
  try {
    const existing = await getPlacementById(req.params.id);
    if (!existing) return errorResponse(res, 'Placement record not found.', 404);

    const affected = await updatePlacement(req.params.id, req.body);
    if (!affected) return errorResponse(res, 'No changes made or invalid fields.', 400);

    await logAudit(db, req.user.id, 'UPDATE', 'placement_records', req.params.id, existing, req.body);

    const updated = await getPlacementById(req.params.id);
    return successResponse(res, updated, 'Placement record updated successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/placements/:id/accept-offer
 * Student accepts placement offer
 */
async function acceptOfferCtrl(req, res, next) {
  try {
    const student = await getStudentByUserId(req.user.id);
    if (!student) return errorResponse(res, 'Student profile not found.', 404);

    const record = await getPlacementById(req.params.id);
    if (!record) return errorResponse(res, 'Placement record not found.', 404);

    if (record.student_id !== student.id) {
      return errorResponse(res, 'Access denied.', 403);
    }

    const result = await acceptOffer(req.params.id, req.user.id);
    if (!result.success) {
      return errorResponse(res, result.message, 400);
    }

    return successResponse(res, null, result.message);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllPlacementsCtrl,
  getPlacementByIdCtrl,
  updatePlacementCtrl,
  acceptOfferCtrl,
};

