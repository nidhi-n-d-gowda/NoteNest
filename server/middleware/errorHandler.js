const mongoose = require('mongoose');

/**
 * Custom API error class with HTTP status code.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * 404 Not Found handler for unknown API routes.
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Express error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle invalid MongoDB ObjectId
  if (err instanceof mongoose.Error.CastError && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid note ID format';
  }

  // Handle Mongoose validation errors
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
  }

  // Handle malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload in request body';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error ${statusCode}]`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  ApiError,
  notFoundHandler,
  errorHandler,
};
