const rateLimit = require('express-rate-limit');

const defaultLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Terlalu banyak permintaan. Coba lagi dalam 15 menit.', error_code: 'ERR_SERVER' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.', error_code: 'ERR_AUTH_INVALID' },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Terlalu banyak upload. Coba lagi dalam 1 menit.', error_code: 'ERR_SERVER' },
});

module.exports = { defaultLimiter, authLimiter, uploadLimiter };
