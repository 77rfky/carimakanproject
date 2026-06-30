const express = require('express');
const router = express.Router();
const foodService = require('../services/food.service');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { optionalAuthenticate } = require('../middlewares/auth.middleware');
const { uploadFood, handleMulterError } = require('../middlewares/upload.middleware');
const { success, created } = require('../utils/response');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Validasi gagal', error_code: 'ERR_VALIDATION', errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  }
  next();
};

// GET /api/foods - list with filters
router.get('/', optionalAuthenticate, async (req, res, next) => {
  try {
    const result = await foodService.getFoods(req.query, req.userId);
    return success(res, result.data, 'Daftar makanan berhasil diambil');
  } catch (err) { next(err); }
});

// GET /api/foods/popular
router.get('/popular', async (req, res, next) => {
  try {
    const foods = await foodService.getPopularFoods(req.query.limit || 10);
    return success(res, foods);
  } catch (err) { next(err); }
});

// GET /api/foods/flash-sales
router.get('/flash-sales', async (req, res, next) => {
  try {
    const flashSaleService = require('../services/flashSale.service');
    const data = await flashSaleService.getActiveFlashSales();
    return success(res, data);
  } catch (err) { next(err); }
});

// GET /api/foods/:id
router.get('/:id', optionalAuthenticate, async (req, res, next) => {
  try {
    const food = await foodService.getFoodById(req.params.id, req.userId);
    return success(res, food);
  } catch (err) { next(err); }
});

// POST /api/foods - Owner creates food
router.post('/', authenticate, authorize('owner', 'admin'), uploadFood.single('image'), handleMulterError, [
  body('name').trim().notEmpty().withMessage('Nama makanan wajib diisi'),
  body('price').isInt({ min: 0 }).withMessage('Harga harus berupa angka positif'),
  body('category_id').isInt().withMessage('Kategori wajib dipilih'),
], validate, async (req, res, next) => {
  try {
    const { Restaurant } = require('../models');
    const restaurant = await Restaurant.findOne({ where: { owner_id: req.userId } });
    if (!restaurant) {
      return res.status(403).json({ success: false, message: 'Anda belum memiliki restoran', error_code: 'ERR_AUTH_UNAUTHORIZED' });
    }
    const food = await foodService.createFood(req.body, restaurant.id, req.file);
    return created(res, food, 'Makanan berhasil ditambahkan');
  } catch (err) { next(err); }
});

// PUT /api/foods/:id
router.put('/:id', authenticate, authorize('owner', 'admin'), uploadFood.single('image'), handleMulterError, async (req, res, next) => {
  try {
    const { Restaurant } = require('../models');
    const restaurant = await Restaurant.findOne({ where: { owner_id: req.userId } });
    const food = await foodService.updateFood(req.params.id, req.body, restaurant?.id, req.file);
    return success(res, food, 'Makanan berhasil diperbarui');
  } catch (err) { next(err); }
});

// PATCH /api/foods/:id/stock - Update stock
router.patch('/:id/stock', authenticate, authorize('owner', 'admin'), [
  body('stock').isInt({ min: 0 }).withMessage('Stok harus berupa angka positif'),
], validate, async (req, res, next) => {
  try {
    const { Restaurant } = require('../models');
    const restaurant = await Restaurant.findOne({ where: { owner_id: req.userId } });
    const food = await foodService.updateStock(req.params.id, req.body.stock, restaurant?.id);
    return success(res, food, 'Stok berhasil diperbarui');
  } catch (err) { next(err); }
});

// DELETE /api/foods/:id
router.delete('/:id', authenticate, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const { Restaurant } = require('../models');
    const restaurant = await Restaurant.findOne({ where: { owner_id: req.userId } });
    await foodService.deleteFood(req.params.id, restaurant?.id);
    return success(res, null, 'Makanan berhasil dihapus');
  } catch (err) { next(err); }
});

module.exports = router;
