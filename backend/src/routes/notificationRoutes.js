'use strict';

const express = require('express');
const {
  getMyNotificationsCtrl,
  markAsReadCtrl,
  markAllAsReadCtrl,
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', getMyNotificationsCtrl);
router.patch('/read-all', markAllAsReadCtrl);
router.patch('/:id/read', markAsReadCtrl);

module.exports = router;

