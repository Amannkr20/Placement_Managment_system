'use strict';

const express = require('express');
const {
  getAllCompaniesCtrl,
  getCompanyByIdCtrl,
  createCompanyCtrl,
  updateCompanyCtrl,
  approveCompanyCtrl,
  deleteCompanyCtrl,
} = require('../controllers/companyController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllCompaniesCtrl);
router.get('/:id', getCompanyByIdCtrl);

router.post('/', authorize('admin', 'placement_officer'), createCompanyCtrl);
router.put('/:id', authorize('admin', 'placement_officer'), updateCompanyCtrl);
router.delete('/:id', authorize('admin'), deleteCompanyCtrl);

router.patch('/:id/approve', authorize('admin'), approveCompanyCtrl);
router.patch('/:id/reject', authorize('admin'), async (req, res, next) => {
  try {
    const { updateCompany } = require('../models/companyModel');
    const { successResponse } = require('../utils/response');
    await updateCompany(req.params.id, { is_verified: 0 });
    return successResponse(res, null, 'Company rejected/unverified.');
  } catch (err) {
    next(err);
  }
});

module.exports = router;

