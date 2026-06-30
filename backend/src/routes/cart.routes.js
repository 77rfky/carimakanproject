const express = require('express');
const router = express.Router();
const cartService = require('../services/cart.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { success } = require('../utils/response');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// GET /api/cart
router.get('/', authenticate, async (req, res, next) => {
  try {
    const result = await cartService.getCart(req.userId);
    return success(res, result);
  } catch (err) { next(err); }
});

// POST /api/cart/items
router.post('/items', authenticate, [
  body('food_id').isInt().withMessage('food_id wajib diisi'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Jumlah minimal 1'),
], validate, async (req, res, next) => {
  try {
    const result = await cartService.addItem(req.userId, req.body);
    return success(res, result, 'Item berhasil ditambahkan ke keranjang');
  } catch (err) { next(err); }
});

// PUT /api/cart/items/:id
router.put('/items/:id', authenticate, [
  body('quantity').isInt({ min: 0 }).withMessage('Jumlah harus berupa angka positif (0 untuk hapus)'),
], validate, async (req, res, next) => {
  try {
    const result = await cartService.updateItem(req.userId, req.params.id, req.body);
    return success(res, result, 'Keranjang berhasil diperbarui');
  } catch (err) { next(err); }
});

// DELETE /api/cart/items/:id
router.delete('/items/:id', authenticate, async (req, res, next) => {
  try {
    const result = await cartService.removeItem(req.userId, req.params.id);
    return success(res, result, 'Item berhasil dihapus dari keranjang');
  } catch (err) { next(err); }
});

// DELETE /api/cart
router.delete('/', authenticate, async (req, res, next) => {
  try {
    await cartService.clearCart(req.userId);
    return success(res, null, 'Keranjang berhasil dikosongkan');
  } catch (err) { next(err); }
});

module.exports = router;
