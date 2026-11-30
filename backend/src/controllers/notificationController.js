'use strict';

const {
  getNotificationsByUserId,
  markAsRead,
  markAllAsRead,
} = require('../models/notificationModel');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * GET /api/notifications
 */
async function getMyNotificationsCtrl(req, res, next) {
  try {
    const notifications = await getNotificationsByUserId(req.user.id);
    return successResponse(res, notifications, 'Notifications retrieved.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/notifications/:id/read
 */
async function markAsReadCtrl(req, res, next) {
  try {
    const affected = await markAsRead(req.params.id, req.user.id);
    if (!affected) return errorResponse(res, 'Notification not found or already read.', 404);
    return successResponse(res, null, 'Notification marked as read.');
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/notifications/read-all
 */
async function markAllAsReadCtrl(req, res, next) {
  try {
    await markAllAsRead(req.user.id);
    return successResponse(res, null, 'All notifications marked as read.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyNotificationsCtrl,
  markAsReadCtrl,
  markAllAsReadCtrl,
};

