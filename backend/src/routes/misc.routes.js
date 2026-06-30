const express = require('express');
const router = express.Router();
const { Banner, Review, Food, User } = require('../models');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { success, created } = require('../utils/response');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// GET /api/banners - public
router.get('/banners', async (req, res, next) => {
  try {
    const now = new Date();
    const banners = await Banner.findAll({
      where: { is_active: true, deleted_at: null },
      order: [['sort_order', 'ASC']],
    });
    return success(res, banners);
  } catch (err) { next(err); }
});

// POST /api/reviews - Authenticated user posts a review
router.post('/reviews', authenticate, [
  body('food_id').isInt().withMessage('food_id wajib diisi'),
  body('order_id').isInt().withMessage('order_id wajib diisi'),
  body('order_item_id').isInt().withMessage('order_item_id wajib diisi'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating harus antara 1-5'),
  body('comment').optional().isLength({ max: 1000 }).withMessage('Komentar maksimal 1000 karakter'),
], validate, async (req, res, next) => {
  try {
    const review = await Review.create({ ...req.body, user_id: req.userId });
    // Update food average rating
    const { sequelize } = require('../config/database');
    const [result] = await sequelize.query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE food_id = ? AND is_visible = 1',
      { replacements: [req.body.food_id] }
    );
    if (result[0]) {
      await Food.update(
        { rating_average: parseFloat(result[0].avg_rating).toFixed(1), total_reviews: result[0].total_reviews },
        { where: { id: req.body.food_id } }
      );
    }
    return created(res, review, 'Review berhasil ditambahkan');
  } catch (err) { next(err); }
});

// GET /api/reviews/food/:foodId
router.get('/reviews/food/:foodId', async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { food_id: req.params.foodId, is_visible: true },
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
      order: [['created_at', 'DESC']],
      limit: 20,
    });
    return success(res, reviews);
  } catch (err) { next(err); }
});

module.exports = router;
