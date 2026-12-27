import env from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // PostgreSQL specific errors
  if (err.code === '23505') {
    statusCode = 409;
    message = 'Resource already exists';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced resource does not exist';
  } else if (err.code === '23514' || err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid input data';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  }

  // Never leak internal error details in production
  if (statusCode === 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
    details = null;
  }

  if (env.nodeEnv !== 'test' && statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.errors = details;
  }

  res.status(statusCode).json(response);
}
