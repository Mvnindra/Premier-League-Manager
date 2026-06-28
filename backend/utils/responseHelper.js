/**
 * Send a successful JSON response.
 */
function success(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
}

/**
 * Send a created (201) JSON response.
 */
function created(res, data, message = 'Created successfully') {
  return success(res, data, message, 201);
}

/**
 * Send an error JSON response.
 */
function error(res, message = 'An error occurred', statusCode = 500, details = null) {
  const body = { success: false, message };
  if (details) body.details = details;
  return res.status(statusCode).json(body);
}

/**
 * Send a paginated response.
 */
function paginated(res, rows, meta, message = 'Success') {
  return res.status(200).json({
    success: true,
    message,
    data: rows,
    pagination: meta
  });
}

module.exports = { success, created, error, paginated };
