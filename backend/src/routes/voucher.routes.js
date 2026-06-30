const express = require('express');
const router = express.Router();
const voucherService = require('../services/voucher.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { success } = require('../utils/response');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// GET /api/vouchers - list active vouchers
router.get('/', async (req, res, next) => {
  try {
    const result = await voucherService.getActiveVouchers(req.query);
    return success(res, result);
  } catch (err) { next(err); }
});

// POST /api/vouchers/validate
router.post('/validate', authenticate, [
  body('code').notEmpty().withMessage('Kode voucher wajib diisi'),
  body('subtotal').isInt({ min: 0 }).withMessage('Subtotal harus berupa angka'),
], validate, async (req, res, next) => {
  try {
    const result = await voucherService.validateVoucher(req.body.code, req.userId, req.body.subtotal);
    return success(res, result, 'Voucher valid');
  } catch (err) { next(err); }
});

module.exports = router;
