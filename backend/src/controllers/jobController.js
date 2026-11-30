'use strict';

const { validationResult } = require('express-validator');
const db = require('../config/db');
const {
  getAllJobs, getEligibleJobsForStudent, getJobById,
  createJob, updateJob, updateJobStatus, deleteJob,
} = require('../models/jobModel');
const { getStudentByUserId } = require('../models/studentModel');
const { successResponse, errorResponse } = require('../utils/response');
const { logAudit } = require('../utils/auditLog');

/**
 * GET /api/jobs
 * Admin/officer → all jobs; student → eligible jobs only.
 */
async function getAllJobsCtrl(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const student = await getStudentByUserId(req.user.id);
      if (!student) return errorResponse(res, 'Student profile not found.', 404);

      const jobs = await getEligibleJobsForStudent(student.id);
      return successResponse(res, jobs, 'Eligible jobs retrieved.');
    }

    const filters = {
      status: req.query.status,
      company_id: req.query.company_id,
    };
    const jobs = await getAllJobs(filters);
    return successResponse(res, jobs, 'Jobs retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/jobs/:id
 */
async function getJobByIdCtrl(req, res, next) {
  try {
    const job = await getJobById(req.params.id);
    if (!job) return errorResponse(res, 'Job not found.', 404);
    return successResponse(res, job, 'Job retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/jobs
 * Admin / placement_officer.
 */
async function createJobCtrl(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const { eligible_department_ids = [], required_skill_ids = [], ...jobData } = req.body;
    const jobId = await createJob(jobData, eligible_department_ids, required_skill_ids);
    await logAudit(db, req.user.id, 'INSERT', 'job_openings', jobId, null, req.body);

    return successResponse(res, { jobId }, 'Job opening created.', 201);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/jobs/:id
 */
async function updateJobCtrl(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors: errors.array() });
    }

    const existing = await getJobById(req.params.id);
    if (!existing) return errorResponse(res, 'Job not found.', 404);

    const affected = await updateJob(req.params.id, req.body);
    await logAudit(db, req.user.id, 'UPDATE', 'job_openings', req.params.id, existing, req.body);

    return successResponse(res, { affected }, 'Job updated.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/jobs/:id/status
 */
async function updateJobStatusCtrl(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ['open', 'closed', 'cancelled'];
    if (!status || !allowed.includes(status)) {
      return errorResponse(res, `Status must be one of: ${allowed.join(', ')}.`, 400);
    }

    const existing = await getJobById(req.params.id);
    if (!existing) return errorResponse(res, 'Job not found.', 404);

    await updateJobStatus(req.params.id, status);
    await logAudit(db, req.user.id, 'UPDATE', 'job_openings', req.params.id, { status: existing.status }, { status });

    return successResponse(res, null, `Job status updated to "${status}".`);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/jobs/:id
 */
async function deleteJobCtrl(req, res, next) {
  try {
    const existing = await getJobById(req.params.id);
    if (!existing) return errorResponse(res, 'Job not found.', 404);

    await deleteJob(req.params.id);
    await logAudit(db, req.user.id, 'DELETE', 'job_openings', req.params.id, existing, null);

    return successResponse(res, null, 'Job deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllJobs: getAllJobsCtrl,
  getJobById: getJobByIdCtrl,
  createJob: createJobCtrl,
  updateJob: updateJobCtrl,
  updateJobStatus: updateJobStatusCtrl,
  deleteJob: deleteJobCtrl,
  getAllJobsCtrl,
  getJobByIdCtrl,
  createJobCtrl,
  updateJobCtrl,
  updateJobStatusCtrl,
  deleteJobCtrl,
};
