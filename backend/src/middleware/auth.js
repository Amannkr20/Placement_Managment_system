'use strict';

const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

/**
 * authenticate — verify JWT Bearer token and attach decoded user to req.user
 */
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role, roleId, iat, exp }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token expired. Please log in again.', 401);
    }
    return errorResponse(res, 'Invalid token.', 401);
  }
}

/**
 * authorize — restrict access to certain roles
 * Usage: authorize('admin', 'placement_officer')
 * @param  {...string} roles
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Not authenticated.', 401);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Access denied. Required role(s): ${roles.join(', ')}.`,
        403
      );
    }

    next();
  };
}

module.exports = { authenticate, authorize };
