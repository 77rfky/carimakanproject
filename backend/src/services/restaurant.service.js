const { Op } = require('sequelize');
const { sequelize, Restaurant, RestaurantImage, Food, Category } = require('../models');
const { paginate, buildMeta } = require('../utils/pagination');
const { haversineDistance } = require('../utils/haversine');

class RestaurantService {
  async getRestaurants(query) {
    const { page, limit, offset, order } = paginate(query);
    const { search, city, is_open } = query;

    const where = { deleted_at: null, is_verified: true };
    if (search) where.name = { [Op.like]: `%${search}%` };
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (is_open === 'true') where.is_open = true;

    const { count, rows } = await Restaurant.findAndCountAll({
      where,
      order,
      limit,
      offset,
      attributes: { exclude: ['deleted_at'] },
    });

    return { data: rows, meta: buildMeta(count, page, limit) };
  }

  async getRestaurantById(id) {
    const restaurant = await Restaurant.findOne({
      where: { id, deleted_at: null, is_verified: true },
      include: [
        { model: RestaurantImage, as: 'images', order: [['sort_order', 'ASC']] },
      ],
    });

    if (!restaurant) {
      const err = new Error('Restoran tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }
    return restaurant;
  }

  async getNearbyRestaurants(lat, lng, radius = 10, limit = 20) {
    // Basic bounding box to pre-filter before Haversine (performance optimization)
    // 1 degree latitude = ~111km
    const latDelta = radius / 111;
    const lngDelta = radius / (111 * Math.cos(lat * (Math.PI / 180)));

    const restaurants = await Restaurant.findAll({
      where: {
        deleted_at: null,
        is_verified: true,
        latitude: { [Op.between]: [parseFloat(lat) - latDelta, parseFloat(lat) + latDelta] },
        longitude: { [Op.between]: [parseFloat(lng) - lngDelta, parseFloat(lng) + lngDelta] },
      },
      limit: parseInt(limit),
    });

    // Exact Haversine distance and filter
    const nearby = restaurants.map(r => {
      const distance = haversineDistance(lat, lng, r.latitude, r.longitude);
      return { ...r.toJSON(), distance };
    }).filter(r => r.distance <= radius).sort((a, b) => a.distance - b.distance);

    return nearby;
  }
  async createPromo(restaurantId, payload) {
    const { food_id, promo_price, start_date, end_date } = payload;
    const { FlashSale, FlashSaleItem, Food } = require('../models');
    
    const food = await Food.findOne({ where: { id: food_id, restaurant_id: restaurantId } });
    if (!food) {
      const err = new Error('Menu tidak ditemukan'); err.statusCode = 404; throw err;
    }

    const t = await require('../models').sequelize.transaction();
    try {
      const sale = await FlashSale.create({
        title: `Promo Spesial ${food.name}`,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        is_active: true,
      }, { transaction: t });

      await FlashSaleItem.create({
        flash_sale_id: sale.id,
        food_id: food.id,
        discount_type: 'nominal',
        discount_value: food.price - promo_price,
        flash_price: promo_price,
        original_price: food.price,
      }, { transaction: t });

      await food.update({ promo_price: promo_price }, { transaction: t });

      await t.commit();
      return sale;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }
}

module.exports = new RestaurantService();
