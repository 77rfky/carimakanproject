const { Op } = require('sequelize');
const { FlashSale, FlashSaleItem, Food, Category, Restaurant } = require('../models');

class FlashSaleService {
  async getActiveFlashSales() {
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
            { model: Category, as: 'category', attributes: ['id', 'name'] },
            { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          ],
        }],
      }],
      order: [['end_date', 'ASC']],
    });
  }

  async checkExpiredFlashSales() {
    const now = new Date();
    const expiredSales = await FlashSale.findAll({
      where: {
        is_active: true,
        end_date: { [Op.lt]: now },
      },
      include: [{ model: FlashSaleItem, as: 'items' }],
    });

    if (expiredSales.length === 0) return 0;

    for (const sale of expiredSales) {
      // Deactivate sale
      await sale.update({ is_active: false });

      // Revert food promo prices
      for (const item of sale.items) {
        const food = await Food.findByPk(item.food_id);
        if (food && food.promo_price === item.flash_price) {
          // Only revert if the promo price is still the flash sale price
          // (in case another promo overwrote it)
          await food.update({ promo_price: null });
        }
      }
    }

    return expiredSales.length;
  }
}

module.exports = new FlashSaleService();
