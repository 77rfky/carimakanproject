const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const restaurantRoutes = require('./restaurant.routes');
const foodRoutes = require('./food.routes');
const cartRoutes = require('./cart.routes');
const orderRoutes = require('./order.routes');
const voucherRoutes = require('./voucher.routes');
const miscRoutes = require('./misc.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/foods', foodRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/vouchers', voucherRoutes);
router.use('/', miscRoutes); // banners /api/banners, reviews /api/reviews

// Categories shortcut
router.get('/categories', async (req, res, next) => {
  try {
    const { Category } = require('../models');
    const categories = await Category.findAll({ where: { is_active: true }, order: [['sort_order', 'ASC']] });
    return res.json({ success: true, message: 'OK', data: categories });
  } catch (err) { next(err); }
});

module.exports = router;
