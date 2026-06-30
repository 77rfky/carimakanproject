const logger = require('../config/logger');

/**
 * Centralized Error Handler Middleware
 * Must be registered LAST in Express middleware chain
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.errorCode || 'ERR_SERVER';
  let errors = err.errors || null;

  // Sequelize Validation Error
  if (err.name === 'SequelizeValidationError') {
    statusCode = 422;
    errorCode = 'ERR_VALIDATION';
    message = 'Validasi data gagal';
    errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
  }

  // Sequelize Unique Constraint Error
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    errorCode = 'ERR_CONFLICT';
    message = 'Data sudah ada (duplikat)';
    errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
  }

  // Sequelize Foreign Key Error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    errorCode = 'ERR_VALIDATION';
    message = 'Data referensi tidak valid';
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'ERR_AUTH_INVALID';
    message = 'Token tidak valid';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'ERR_AUTH_INVALID';
    message = 'Token sudah expired';
  }

  // Log error
  if (statusCode >= 500) {
    logger.error(`[${errorCode}] ${message}`, {
      stack: err.stack,
      path: req.path,
      method: req.method,
      body: req.body,
      user: req.userId,
    });
  } else {
    logger.warn(`[${errorCode}] ${message} | ${req.method} ${req.path}`);
  }

  const payload = { success: false, message, error_code: errorCode };
  if (errors) payload.errors = errors;
  if (process.env.NODE_ENV === 'development' && err.stack) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
};

/**
 * 404 Handler — for unmatched routes
 */
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} tidak ditemukan`,
    error_code: 'ERR_NOT_FOUND',
  });
};

module.exports = { errorHandler, notFoundHandler };
