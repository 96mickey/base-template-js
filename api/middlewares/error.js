const httpStatus = require('http-status');
const { isCelebrateError } = require('celebrate');
const APIError = require('../utils/APIError');
const { env } = require('../../config/vars');

// Constants
const DEFAULT_ERROR_STATUS = httpStatus.INTERNAL_SERVER_ERROR;
const DEFAULT_ERROR_MESSAGE = 'Internal Server Error';
const IS_DEVELOPMENT = env === 'development';

/**
 * Extract validation error details from Celebrate error
 * @param {Object} err - Celebrate error object
 * @returns {Array} Array of validation error details
 */
const extractCelebrateErrors = (err) => {
  if (!err.details) {
    return [];
  }

  return Array.from(err.details.values()).flatMap((value) => (
    value?.details && Array.isArray(value.details) ? value.details : []
  ));
};

/**
 * Log error details (only in development or for server errors)
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 */
const logError = (err, req) => {
  if (IS_DEVELOPMENT || (!err.status || err.status >= 500)) {
    // eslint-disable-next-line no-console -- operational logging
    console.error('Error:', {
      message: err.message,
      status: err.status,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
    });
  }
};

/**
 * Final error handler middleware
 * Sends error response with stacktrace only during development
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (unused, but required for error middleware)
 * @public
 */
// Express error handlers must declare four arguments.
// eslint-disable-next-line no-unused-vars
const handler = (err, req, res, next) => {
  // Ensure we have a valid status code (convert to number if string)
  const status = Number.parseInt(err.status || DEFAULT_ERROR_STATUS, 10) || DEFAULT_ERROR_STATUS;
  // Build error response
  const response = {
    code: status,
    message: err.message || httpStatus[status] || DEFAULT_ERROR_MESSAGE,
  };

  // Include errors array if present
  if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
    response.errors = err.errors;
  }

  // Only include stack trace in development
  if (IS_DEVELOPMENT && err.stack) {
    response.stack = err.stack;
  }

  // Log error for debugging
  logError(err, req);

  // Send error response
  res.status(status);
  res.json(response);
};

exports.handler = handler;

/**
 * Validation error handler middleware
 * Converts Celebrate validation errors to APIError format
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @public
 */
exports.validationError = (err, req, res, next) => {
  // If this isn't a Celebrate error, pass it to the next error handler
  if (!isCelebrateError(err)) {
    return next(err);
  }

  // Extract validation error details
  const validationErrors = extractCelebrateErrors(err);
  // Get the first error message as the main message
  const firstError = validationErrors[0];
  const errorMessage = firstError?.message || 'Validation Error';

  // Create APIError with validation details
  const apiError = new APIError({
    message: errorMessage,
    status: httpStatus.BAD_REQUEST,
    errors: validationErrors.map((e) => e.message).filter(Boolean),
  });

  return next(apiError);
};

/**
 * Error converter middleware
 * Converts non-APIError instances to APIError format
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @public
 */
exports.converter = (err, req, res, next) => {
  let convertedError = err;

  // Convert to APIError if it's not already one
  if (!(err instanceof APIError)) {
    // Determine status code
    const status = err.status
                   || (err.statusCode && err.statusCode < 600 ? err.statusCode : undefined)
                   || DEFAULT_ERROR_STATUS;

    convertedError = new APIError({
      message: err.message || httpStatus[status] || DEFAULT_ERROR_MESSAGE,
      status,
      stack: err.stack,
      errors: err.errors,
    });
  }

  return next(convertedError);
};

/**
 * 404 Not Found handler middleware
 * Catches unmatched routes and forwards to error handler
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @public
 */
exports.notFound = (req, res, next) => {
  const err = new APIError({
    message: `Route ${req.method} ${req.originalUrl} not found`,
    status: httpStatus.NOT_FOUND,
  });
  return next(err);
};
