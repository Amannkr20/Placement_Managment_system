'use strict';

const express = require('express');
const {
  getAllPlacementsCtrl,
  getPlacementByIdCtrl,
  updatePlacementCtrl,
  acceptOfferCtrl,
} = require('../controllers/placementController');
const { authenticate, authorize } = require('../middleware/auth');
const { updatePlacement } = require('../models/placementModel');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllPlacementsCtrl);
router.get('/:id', getPlacementByIdCtrl);
router.put('/:id', authorize('admin'), updatePlacementCtrl);
router.patch('/:id/accept', acceptOfferCtrl);
router.post('/:id/accept-offer', acceptOfferCtrl);

router.patch('/:id/reject', async (req, res, next) => {
  try {
    await updatePlacement(req.params.id, { offer_status: 'rejected' });
    return successResponse(res, null, 'Offer rejected.');
  } catch (err) {
    next(err);
  }
});

module.exports = router;

