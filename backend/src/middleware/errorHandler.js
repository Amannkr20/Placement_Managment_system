'use strict';

const multer = require('multer');

/**
 * Global error-handling middleware.
 * Must be registered LAST in the Express middleware chain.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ErrorHandler]', err);

  // express-validator validation errors (array shape)
  if (Array.isArray(err)) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: err.map((e) => ({ field: e.path || e.param, message: e.msg })),
    });
  }

  // Multer file upload errors
  if (err instanceof multer.MulterError) {
    let message = 'File upload error.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File too large. Maximum allowed size is 5 MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = err.field || 'Only PDF files are allowed.';
    }
    return res.status(400).json({ success: false, message, data: null });
  }

  // JWT errors (also handled in auth middleware, but catch any that bubble up)
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token.', data: null });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired.', data: null });
  }

  // MySQL duplicate-entry error
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists.',
      data: null,
    });
  }

  // Express body-parser / JSON syntax errors
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body.', data: null });
  }

  // Generic / unexpected errors
  const statusCode = err.statusCode || err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error.'
      : err.message || 'Internal server error.';

  return res.status(statusCode).json({ success: false, message, data: null });
}

module.exports = errorHandler;
