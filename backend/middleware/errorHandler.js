const { parseOracleError } = require('../utils/oracleHelper');

/**
 * Central Express error handler. Catches anything passed via next(err).
 */
function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ERROR ${req.method} ${req.originalUrl}:`, err.message);

  // Oracle / DB errors
  if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
    const msg = parseOracleError(err);
    return res.status(400).json({ success: false, message: msg });
  }

  // Multer file-size limit
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Maximum size is 5MB.' });
  }

  // JWT errors (usually caught in middleware, but just in case)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }

  // Validation errors (custom)
  if (err.status) {
    return res.status(err.status).json({ success: false, message: err.message });
  }

  // Fallback
  return res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
}

module.exports = errorHandler;
