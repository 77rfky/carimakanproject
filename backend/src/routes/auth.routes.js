const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authLimiter } = require('../middlewares/rateLimit.middleware');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

/**
 * @swagger
 * tags: [{ name: Auth, description: Authentication endpoints }]
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register akun baru
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: "Budi Santoso" }
 *               email: { type: string, example: "budi@email.com" }
 *               password: { type: string, minLength: 6, example: "password123" }
 *               phone: { type: string, example: "08123456789" }
 *     responses:
 *       201: { description: Registrasi berhasil }
 *       409: { description: Email sudah terdaftar }
 *       422: { description: Validasi gagal }
 */
router.post('/register', authLimiter, [
  body('name').trim().notEmpty().withMessage('Nama wajib diisi').isLength({ max: 100 }).withMessage('Nama maksimal 100 karakter'),
  body('email').isEmail().normalizeEmail().withMessage('Format email tidak valid'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
  body('phone').optional().isMobilePhone('id-ID').withMessage('Nomor telepon tidak valid'),
], validate, authController.register.bind(authController));

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login dengan email & password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Login berhasil, includes access_token & refresh_token }
 *       401: { description: Kredensial tidak valid }
 */
router.post('/login', authLimiter, [
  body('email').isEmail().normalizeEmail().withMessage('Format email tidak valid'),
  body('password').notEmpty().withMessage('Password wajib diisi'),
], validate, authController.login.bind(authController));

router.post('/logout', authController.logout.bind(authController));
router.post('/refresh', authController.refresh.bind(authController));
router.get('/verify-email/:token', authController.verifyEmail.bind(authController));
router.post('/forgot-password', authLimiter, [
  body('email').isEmail().normalizeEmail().withMessage('Format email tidak valid'),
], validate, authController.forgotPassword.bind(authController));
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Token wajib diisi'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
], validate, authController.resetPassword.bind(authController));
router.get('/me', authenticate, authController.me.bind(authController));

module.exports = router;
