const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Category } = require('../models');
const restaurantService = require('../services/restaurant.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { uploadRestaurant, handleMulterError } = require('../middlewares/upload.middleware');
const { success, created, notFound } = require('../utils/response');
const { paginate, buildMeta } = require('../utils/pagination');

// GET /api/categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Category.findAll({ where: { is_active: true }, order: [['sort_order', 'ASC'], ['name', 'ASC']] });
    return success(res, categories);
  } catch (err) { next(err); }
});

// GET /api/restaurants
router.get('/', async (req, res, next) => {
  try {
    const result = await restaurantService.getRestaurants(req.query);
    return success(res, result.data, 'Daftar restoran berhasil diambil');
  } catch (err) { next(err); }
});

// GET /api/restaurants/nearby
router.get('/nearby', async (req, res, next) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) return res.status(400).json({ success: false, message: 'lat dan lng wajib diisi', error_code: 'ERR_VALIDATION' });
    const data = await restaurantService.getNearbyRestaurants(parseFloat(lat), parseFloat(lng), parseFloat(radius) || 10);
    return success(res, data, 'Restoran terdekat berhasil diambil');
  } catch (err) { next(err); }
});

// GET /api/restaurants/:id
router.get('/:id', async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getRestaurantById(req.params.id);
    return success(res, restaurant);
  } catch (err) { next(err); }
});

// GET /api/restaurants/:id/foods
router.get('/:id/foods', async (req, res, next) => {
  try {
    const { Food, Category } = require('../models');
    const { page, limit, offset, order } = paginate(req.query);
    const { count, rows } = await Food.findAndCountAll({
      where: { restaurant_id: req.params.id, deleted_at: null },
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'icon'] }],
      order,
      limit,
      offset,
    });
    return success(res, { data: rows, meta: buildMeta(count, page, limit) });
  } catch (err) { next(err); }
});

// POST /api/restaurants/:id/promos
router.post('/:id/promos', authenticate, authorize(['owner', 'admin']), async (req, res, next) => {
  try {
    const result = await restaurantService.createPromo(req.params.id, req.body);
    return created(res, result, 'Promo berhasil dibuat');
  } catch (err) { next(err); }
});

module.exports = router;
