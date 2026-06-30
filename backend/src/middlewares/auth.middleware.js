const jwt = require('jsonwebtoken');
const { unauthorized, forbidden } = require('../utils/response');
const { User, Role, RefreshToken } = require('../models');

/**
 * Authenticate — Verify JWT access token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return unauthorized(res, 'Token autentikasi tidak ditemukan');
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return unauthorized(res, 'Access token sudah expired');
      }
      return unauthorized(res, 'Token tidak valid');
    }

    const user = await User.findOne({
      where: { id: decoded.id, is_active: true },
      include: [{ model: Role, as: 'role' }],
    });

    if (!user) {
      return unauthorized(res, 'Akun tidak ditemukan atau sudah dinonaktifkan');
    }

    req.user = user;
    req.userId = user.id;
    req.userRole = user.role?.name;
    next();
  } catch (err) {
    return unauthorized(res, 'Autentikasi gagal');
  }
};

/**
 * Optional authenticate — attach user if token present, else continue as guest
 */
const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findOne({
        where: { id: decoded.id, is_active: true },
        include: [{ model: Role, as: 'role' }],
      });
      req.user = user || null;
      req.userId = user?.id || null;
    } catch {
      req.user = null;
      req.userId = null;
    }
    next();
  } catch (err) {
    req.user = null;
    next();
  }
};

module.exports = { authenticate, optionalAuthenticate };
