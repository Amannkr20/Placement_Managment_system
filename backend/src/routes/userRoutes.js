'use strict';

const express = require('express');
const {
  getAllUsersCtrl,
  updateUserStatusCtrl,
  updateUserRoleCtrl,
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const db = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', getAllUsersCtrl);
router.patch('/:id/active', (req, res, next) => {
  req.body = { is_active: req.body.is_active };
  updateUserStatusCtrl(req, res, next);
});
router.patch('/:id/approve', (req, res, next) => {
  req.body = { is_approved: req.body.is_approved };
  updateUserStatusCtrl(req, res, next);
});
router.patch('/:id/role', async (req, res, next) => {
  try {
    let roleId = req.body.role_id;
    if (!roleId && req.body.role) {
      const [rRows] = await db.query(`SELECT id FROM roles WHERE name = ?`, [req.body.role]);
      if (rRows.length) roleId = rRows[0].id;
    }
    if (!roleId) return errorResponse(res, 'Invalid role specified.', 400);

    req.body.role_id = roleId;
    updateUserRoleCtrl(req, res, next);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

