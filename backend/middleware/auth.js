const jwt = require('jsonwebtoken');
const { error } = require('../utils/responseHelper');

/**
 * Verify JWT and attach decoded payload to req.user.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Token expired. Please log in again.', 401);
    }
    return error(res, 'Invalid token.', 401);
  }
}

/**
 * Restrict access to Admin role only.
 * Must be used after authenticate().
 */
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'Admin') {
    return error(res, 'Access denied. Admin role required.', 403);
  }
  next();
}

module.exports = { authenticate, adminOnly };
