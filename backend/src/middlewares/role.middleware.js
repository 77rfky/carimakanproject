const { forbidden } = require('../utils/response');

/**
 * Role-Based Access Control Middleware
 * Usage: authorize('admin'), authorize('admin', 'owner'), authorize(['admin', 'owner'])
 */
const authorize = (...roles) => {
  const allowedRoles = roles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return forbidden(res, 'Autentikasi diperlukan');
    }
    const userRole = req.userRole;
    if (!allowedRoles.includes(userRole)) {
      return forbidden(res, 'Anda tidak memiliki akses ke resource ini');
    }
    next();
  };
};

/**
 * Ensure user owns the resource or is admin
 */
const authorizeOwnerOrAdmin = (req, res, next) => {
  if (!req.user) return forbidden(res, 'Autentikasi diperlukan');
  const role = req.userRole;
  if (role === 'admin') return next();
  if (role === 'owner') return next();
  return forbidden(res, 'Hanya owner atau admin yang dapat mengakses ini');
};

/**
 * Verify email middleware
 */
const requireVerifiedEmail = (req, res, next) => {
  if (!req.user?.is_verified) {
    return forbidden(res, 'Email belum diverifikasi. Silakan verifikasi email Anda terlebih dahulu.');
  }
  next();
};

module.exports = { authorize, authorizeOwnerOrAdmin, requireVerifiedEmail };
