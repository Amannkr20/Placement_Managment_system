'use strict';

const express = require('express');
const {
  getAllStudentsCtrl,
  getStudentByIdCtrl,
  createStudentCtrl,
  updateStudentCtrl,
  uploadResumeCtrl,
  deleteStudentCtrl,
  importStudentsCSV,
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadResume, uploadCSV } = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'placement_officer'), getAllStudentsCtrl);
router.post('/import', authorize('admin'), uploadCSV, importStudentsCSV);
router.post('/', authorize('admin'), createStudentCtrl);

router.get('/:id', getStudentByIdCtrl);
router.put('/:id', updateStudentCtrl);
router.delete('/:id', authorize('admin'), deleteStudentCtrl);
router.post('/:id/resume', uploadResume, uploadResumeCtrl);

module.exports = router;

