const { Op } = require('sequelize');
const { sequelize, Food, Category, Restaurant, FoodImage, FoodView, Favorite, FlashSaleItem, FlashSale, Review } = require('../models');
const { paginate, buildMeta } = require('../utils/pagination');
const logger = require('../config/logger');

class FoodService {
  async getFoods(query, userId = null) {
    const { page, limit, offset, order } = paginate(query);
    const { search, category_id, restaurant_id, min_price, max_price, sort, is_available, has_promo } = query;

    const where = { deleted_at: null };
    if (search) where.name = { [Op.like]: `%${search}%` };
    if (category_id) where.category_id = category_id;
    if (restaurant_id) where.restaurant_id = restaurant_id;
    if (min_price) where.price = { ...where.price, [Op.gte]: parseInt(min_price) };
    if (max_price) where.price = { ...where.price, [Op.lte]: parseInt(max_price) };
    if (is_available === 'true') where.is_available = true;
    if (has_promo === 'true') where.promo_price = { [Op.not]: null };

    let orderBy;
    switch (sort) {
      case 'price_asc': orderBy = [['price', 'ASC']]; break;
      case 'price_desc': orderBy = [['price', 'DESC']]; break;
      case 'rating': orderBy = [['rating_average', 'DESC']]; break;
      case 'popular': orderBy = [['total_sold', 'DESC']]; break;
      default: orderBy = [['created_at', 'DESC']];
    }

    const { count, rows } = await Food.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'icon'] },
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'slug', 'image', 'rating_average'] },
        { model: FoodImage, as: 'images', limit: 1, order: [['sort_order', 'ASC']] },
      ],
      order: orderBy,
      limit,
      offset,
      distinct: true,
    });

    return { data: rows, meta: buildMeta(count, page, limit) };
  }

  async getFoodById(id, userId = null) {
    const food = await Food.findOne({
      where: { id, deleted_at: null },
      include: [
        { model: Category, as: 'category' },
        { model: Restaurant, as: 'restaurant' },
        { model: FoodImage, as: 'images', order: [['sort_order', 'ASC']] },
        {
          model: Review, as: 'reviews',
          limit: 5,
          order: [['created_at', 'DESC']],
          include: [{ model: require('../models').User, as: 'user', attributes: ['id', 'name'] }],
        },
      ],
    });

    if (!food) {
      const err = new Error('Makanan tidak ditemukan');
      err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }

    // Track view (non-blocking)
    FoodView.create({ food_id: food.id, user_id: userId }).catch(() => {});
    Food.increment('total_views', { where: { id: food.id } }).catch(() => {});

    // Check active flash sale
    const now = new Date();
    const flashSaleItem = await FlashSaleItem.findOne({
      where: { food_id: food.id },
      include: [{
        model: FlashSale, as: 'flashSale',
        where: { is_active: true, start_date: { [Op.lte]: now }, end_date: { [Op.gte]: now } },
      }],
    });

    const result = food.toJSON();
    result.flash_sale = flashSaleItem || null;

    // Check if favorited by current user
    if (userId) {
      const fav = await Favorite.findOne({ where: { user_id: userId, food_id: food.id } });
      result.is_favorited = !!fav;
    } else {
      result.is_favorited = false;
    }

    return result;
  }

  async getPopularFoods(limit = 10) {
    return Food.findAll({
      where: { is_available: true, deleted_at: null },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'icon'] },
        { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'slug'] },
      ],
      order: [['total_views', 'DESC'], ['total_sold', 'DESC']],
      limit: parseInt(limit),
    });
  }

  async getFlashSaleFoods() {
    const now = new Date();
    return FlashSale.findAll({
      where: {
        is_active: true,
        start_date: { [Op.lte]: now },
        end_date: { [Op.gte]: now },
      },
      include: [{
        model: FlashSaleItem, as: 'items',
        include: [{
          model: Food, as: 'food',
          include: [
            { model: Category, as: 'category', attributes: ['id', 'name', 'icon'] },
            { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          ],
        }],
      }],
      order: [['end_date', 'ASC']],
    });
  }

  async createFood(data, restaurantId, file) {
    const food = await Food.create({
      ...data,
      restaurant_id: restaurantId,
      image: file ? file.path.replace(/\\/g, '/') : null,
    });
    return food;
  }

  async updateFood(id, data, restaurantId, file) {
    const food = await Food.findOne({ where: { id, restaurant_id: restaurantId, deleted_at: null } });
    if (!food) {
      const err = new Error('Makanan tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }
    const updates = { ...data };
    if (file) updates.image = file.path.replace(/\\/g, '/');
    await food.update(updates);
    return food;
  }

  async updateStock(id, stock, restaurantId) {
    const food = await Food.findOne({ where: { id, restaurant_id: restaurantId } });
    if (!food) {
      const err = new Error('Makanan tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }
    await food.update({ stock, is_available: stock > 0 });
    return food;
  }

  async deleteFood(id, restaurantId) {
    const food = await Food.findOne({ where: { id, restaurant_id: restaurantId, deleted_at: null } });
    if (!food) {
      const err = new Error('Makanan tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }
    await food.destroy();
    return true;
  }
}

module.exports = new FoodService();
