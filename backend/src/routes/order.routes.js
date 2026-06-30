const express = require('express');
const router = express.Router();
const orderService = require('../services/order.service');
const paymentService = require('../services/payment.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { success, created } = require('../utils/response');
const { paginate, buildMeta } = require('../utils/pagination');
const { Order, OrderItem, OrderStatusHistory, Payment, Restaurant } = require('../models');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// POST /api/orders/checkout
router.post('/checkout', authenticate, [
  body('address_id').isInt().withMessage('Alamat pengiriman wajib dipilih'),
], validate, async (req, res, next) => {
  try {
    const result = await orderService.checkout(req.userId, req.body);
    return created(res, result, 'Pesanan berhasil dibuat');
  } catch (err) { next(err); }
});

// GET /api/orders - user's orders
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { page, limit, offset, order } = paginate(req.query);
    const { status } = req.query;
    const where = { user_id: req.userId };
    if (status) where.order_status = status;

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: OrderItem, as: 'items', attributes: ['id', 'food_name', 'food_image', 'quantity', 'food_price', 'subtotal'] },
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'image'] },
        { model: Payment, as: 'payment', attributes: ['id', 'payment_status', 'snap_token', 'snap_redirect_url', 'payment_type'] },
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
      distinct: true,
    });

    return success(res, { data: rows, meta: buildMeta(count, page, limit) });
  } catch (err) { next(err); }
});

// GET /api/orders/:id - order detail
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [
        { model: OrderItem, as: 'items' },
        { model: OrderStatusHistory, as: 'statusHistories', order: [['created_at', 'DESC']] },
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'image', 'phone', 'address'] },
        { model: Payment, as: 'payment' },
      ],
    });

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan', error_code: 'ERR_NOT_FOUND' });
    return success(res, order);
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/status - Owner/Admin updates status
router.patch('/:id/status', authenticate, authorize('owner', 'admin', 'driver'), [
  body('status').notEmpty().withMessage('Status wajib diisi'),
], validate, async (req, res, next) => {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status, req.userId, req.body.notes);
    return success(res, order, 'Status pesanan berhasil diperbarui');
  } catch (err) { next(err); }
});

// POST /api/orders/:id/cancel - User cancels own order
router.post('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, user_id: req.userId } });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan', error_code: 'ERR_NOT_FOUND' });
    if (!['pending', 'confirmed'].includes(order.order_status)) {
      return res.status(400).json({ success: false, message: 'Pesanan tidak dapat dibatalkan pada status ini', error_code: 'ERR_VALIDATION' });
    }
    const updated = await orderService.updateOrderStatus(req.params.id, 'cancelled', req.userId, req.body.reason || 'Dibatalkan oleh pengguna');
    return success(res, updated, 'Pesanan berhasil dibatalkan');
  } catch (err) { next(err); }
});

// POST /api/orders/payments/mock-webhook - Mock Gateway callback
router.post('/payments/mock-webhook', async (req, res, next) => {
  try {
    const { order_id } = req.body;
    const { Payment, Order } = require('../models');
    
    const payment = await Payment.findOne({ where: { order_id } });
    const order = await Order.findByPk(order_id);
    
    if (!payment || !order) return res.status(404).json({ success: false, message: 'Not found' });
    
    await payment.update({ payment_status: 'capture', paid_at: new Date() });
    const updatedOrder = await orderService.updateOrderStatus(order.id, 'confirmed', null, 'Pembayaran (Mock) Berhasil');
    
    // Send events
    const { emitToUser } = require('../config/socket');
    emitToUser(order.user_id, 'payment:success', { order_id: order.id });
    
    return res.status(200).json({ success: true, message: 'Mock payment success', data: updatedOrder });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/payments/webhook - Midtrans webhook callback
router.post('/payments/webhook', async (req, res, next) => {
  try {
    await paymentService.handleWebhook(req.body);
    return res.status(200).json({ status: 'OK' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
