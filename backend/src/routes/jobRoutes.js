'use strict';

const express = require('express');
const {
  getAllJobsCtrl,
  getJobByIdCtrl,
  createJobCtrl,
  updateJobCtrl,
  updateJobStatusCtrl,
  deleteJobCtrl,
} = require('../controllers/jobController');
const { authenticate, authorize } = require('../middleware/auth');
const { getStudentByUserId } = require('../models/studentModel');
const { getEligibleJobsForStudent } = require('../models/jobModel');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.use(authenticate);

router.get('/eligible', async (req, res, next) => {
  try {
    const student = await getStudentByUserId(req.user.id);
    if (!student) return errorResponse(res, 'Student profile not found.', 404);
    const jobs = await getEligibleJobsForStudent(student.id);
    return successResponse(res, jobs, 'Eligible jobs retrieved.');
  } catch (err) {
    next(err);
  }
});

router.get('/', getAllJobsCtrl);
router.get('/:id', getJobByIdCtrl);

router.post('/', authorize('admin', 'placement_officer'), createJobCtrl);
router.put('/:id', authorize('admin', 'placement_officer'), updateJobCtrl);
router.patch('/:id/status', authorize('admin', 'placement_officer'), updateJobStatusCtrl);
router.delete('/:id', authorize('admin'), deleteJobCtrl);

module.exports = router;

