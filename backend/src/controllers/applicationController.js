'use strict';

const {
  getAllApplications,
  getApplicationById,
  getApplicationsByStudentId,
  submitApplication,
  updateApplicationStatus,
  withdrawApplication,
  getStatusHistory,
} = require('../models/applicationModel');
const { getStudentByUserId } = require('../models/studentModel');
const { createNotification } = require('../models/notificationModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');
const db = require('../config/db');

/**
 * GET /api/applications
 */
async function getAllApplicationsCtrl(req, res, next) {
  try {
    let applications;
    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student) return errorResponse(res, 'Student profile not found.', 404);
      applications = await getApplicationsByStudentId(student.id);
    } else {
      const filters = {
        status: req.query.status,
        job_id: req.query.job_id,
        student_id: req.query.student_id,
      };
      applications = await getAllApplications(filters);
    }
    return successResponse(res, applications, 'Applications retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/applications/:id
 */
async function getApplicationByIdCtrl(req, res, next) {
  try {
    const app = await getApplicationById(req.params.id);
    if (!app) return errorResponse(res, 'Application not found.', 404);

    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student || app.student_id !== student.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
    }

    return successResponse(res, app, 'Application retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/applications
 * Student applies for a job
 */
async function submitApplicationCtrl(req, res, next) {
  try {
    const student = await getStudentByUserId(req.user.id);
    if (!student) return errorResponse(res, 'Student profile not found.', 404);

    const { job_id } = req.body;
    if (!job_id) return errorResponse(res, 'job_id is required.', 400);

    const result = await submitApplication(student.id, job_id, req.user.id);
    if (!result.success) {
      return errorResponse(res, result.message, 400);
    }

    await logAudit(db, req.user.id, 'INSERT', 'applications', result.appId, null, {
      student_id: student.id,
      job_id,
      status: 'applied',
    });

    return successResponse(res, { applicationId: result.appId }, result.message, 201);
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/applications/:id/status
 * Admin / placement_officer
 */
async function updateApplicationStatusCtrl(req, res, next) {
  try {
    const { status, remarks } = req.body;
    if (!status) return errorResponse(res, 'Status is required.', 400);

    const validStatuses = ['applied', 'interview_scheduled', 'selected', 'rejected', 'withdrawn'];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, `Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const app = await getApplicationById(req.params.id);
    if (!app) return errorResponse(res, 'Application not found.', 404);

    const updated = await updateApplicationStatus(req.params.id, status, req.user.id, remarks);
    if (!updated) return errorResponse(res, 'Failed to update application.', 400);

    // Notify student if user_id can be resolved
    try {
      const [students] = await db.query(`SELECT user_id FROM students WHERE id = ?`, [app.student_id]);
      if (students.length && students[0].user_id) {
        await createNotification(
          students[0].user_id,
          'Application Status Update',
          `Your application for "${app.job_title}" has been updated to "${status}".`,
          'application'
        );
      }
    } catch (notifErr) {
      console.warn('Notification failed:', notifErr.message);
    }

    await logAudit(db, req.user.id, 'UPDATE', 'applications', req.params.id, { status: app.status }, { status, remarks });

    return successResponse(res, null, `Application status updated to '${status}'.`);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/applications/:id
 * Student withdraws their application
 */
async function withdrawApplicationCtrl(req, res, next) {
  try {
    const student = await getStudentByUserId(req.user.id);
    if (!student) return errorResponse(res, 'Student profile not found.', 404);

    const affected = await withdrawApplication(req.params.id, student.id);
    if (!affected) {
      return errorResponse(res, 'Cannot withdraw this application or already processed.', 400);
    }

    await logAudit(db, req.user.id, 'UPDATE', 'applications', req.params.id, null, { status: 'withdrawn' });

    return successResponse(res, null, 'Application withdrawn successfully.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/applications/:id/history
 */
async function getStatusHistoryCtrl(req, res, next) {
  try {
    const history = await getStatusHistory(req.params.id);
    return successResponse(res, history, 'Application status history retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllApplicationsCtrl,
  getApplicationByIdCtrl,
  submitApplicationCtrl,
  updateApplicationStatusCtrl,
  withdrawApplicationCtrl,
  getStatusHistoryCtrl,
};

