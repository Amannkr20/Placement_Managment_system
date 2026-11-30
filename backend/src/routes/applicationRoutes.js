'use strict';

const express = require('express');
const {
  getAllApplicationsCtrl,
  getApplicationByIdCtrl,
  submitApplicationCtrl,
  updateApplicationStatusCtrl,
  withdrawApplicationCtrl,
  getStatusHistoryCtrl,
} = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middleware/auth');
const { getStudentByUserId } = require('../models/studentModel');
const { getApplicationsByStudentId } = require('../models/applicationModel');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.use(authenticate);

router.get('/my', async (req, res, next) => {
  try {
    const student = await getStudentByUserId(req.user.id);
    if (!student) return errorResponse(res, 'Student profile not found.', 404);
    const apps = await getApplicationsByStudentId(student.id);
    return successResponse(res, apps, 'My applications retrieved.');
  } catch (err) {
    next(err);
  }
});

router.get('/', getAllApplicationsCtrl);
router.post('/', authorize('student'), submitApplicationCtrl);
router.get('/:id', getApplicationByIdCtrl);
router.get('/:id/history', getStatusHistoryCtrl);
router.patch('/:id/status', authorize('admin', 'placement_officer'), updateApplicationStatusCtrl);
router.patch('/:id/withdraw', withdrawApplicationCtrl);
router.delete('/:id', withdrawApplicationCtrl);

module.exports = router;

