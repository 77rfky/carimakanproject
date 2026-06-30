const express = require('express');
const router = express.Router();
const userService = require('../services/user.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { uploadAvatar, handleMulterError, getImageUrl } = require('../middlewares/upload.middleware');
const { success, created, notFound } = require('../utils/response');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// GET /api/users/profile
router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const profile = await userService.getProfile(req.userId);
    return success(res, { ...req.user.toSafeJSON(), profile });
  } catch (err) { next(err); }
});

// PUT /api/users/profile
router.put('/profile', authenticate, uploadAvatar.single('avatar'), handleMulterError, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Nama minimal 2 karakter'),
  body('phone').optional().isMobilePhone('id-ID').withMessage('Nomor telepon tidak valid'),
  body('bio').optional().isLength({ max: 200 }).withMessage('Bio maksimal 200 karakter'),
], validate, async (req, res, next) => {
  try {
    const profile = await userService.updateProfile(req.userId, req.body, req.file);
    return success(res, profile, 'Profil berhasil diperbarui');
  } catch (err) { next(err); }
});

// GET /api/users/addresses
router.get('/addresses', authenticate, async (req, res, next) => {
  try {
    const addresses = await userService.getAddresses(req.userId);
    return success(res, addresses);
  } catch (err) { next(err); }
});

// POST /api/users/addresses
router.post('/addresses', authenticate, [
  body('label').notEmpty().withMessage('Label alamat wajib diisi'),
  body('recipient_name').notEmpty().withMessage('Nama penerima wajib diisi'),
  body('recipient_phone').notEmpty().withMessage('Nomor telepon penerima wajib diisi'),
  body('full_address').notEmpty().withMessage('Alamat lengkap wajib diisi'),
  body('city').notEmpty().withMessage('Kota wajib diisi'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude tidak valid'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude tidak valid'),
], validate, async (req, res, next) => {
  try {
    const address = await userService.addAddress(req.userId, req.body);
    return created(res, address, 'Alamat berhasil ditambahkan');
  } catch (err) { next(err); }
});

// PUT /api/users/addresses/:id
router.put('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    const address = await userService.updateAddress(req.userId, req.params.id, req.body);
    return success(res, address, 'Alamat berhasil diperbarui');
  } catch (err) { next(err); }
});

// DELETE /api/users/addresses/:id
router.delete('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    await userService.deleteAddress(req.userId, req.params.id);
    return success(res, null, 'Alamat berhasil dihapus');
  } catch (err) { next(err); }
});

// GET /api/users/favorites
router.get('/favorites', authenticate, async (req, res, next) => {
  try {
    const favorites = await userService.getFavorites(req.userId);
    return success(res, favorites);
  } catch (err) { next(err); }
});

// POST /api/users/favorites/toggle
router.post('/favorites/toggle', authenticate, [
  body('food_id').isInt().withMessage('food_id harus berupa angka'),
], validate, async (req, res, next) => {
  try {
    const result = await userService.toggleFavorite(req.userId, req.body.food_id);
    return success(res, result, result.favorited ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit');
  } catch (err) { next(err); }
});

// GET /api/users/notifications
router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const notifications = await userService.getNotifications(req.userId);
    return success(res, notifications);
  } catch (err) { next(err); }
});

// PUT /api/users/notifications/:id/read
router.put('/notifications/:id/read', authenticate, async (req, res, next) => {
  try {
    await userService.markNotificationRead(req.userId, req.params.id);
    return success(res, null, 'Notifikasi ditandai sudah dibaca');
  } catch (err) { next(err); }
});

// PUT /api/users/notifications/read-all
router.put('/notifications/read-all', authenticate, async (req, res, next) => {
  try {
    await userService.markAllNotificationsRead(req.userId);
    return success(res, null, 'Semua notifikasi sudah dibaca');
  } catch (err) { next(err); }
});

module.exports = router;
