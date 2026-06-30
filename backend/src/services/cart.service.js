const { Op } = require('sequelize');
const { sequelize, Cart, CartItem, Food, Restaurant } = require('../models');

class CartService {
  async getCart(userId) {
    let cart = await Cart.findOne({
      where: { user_id: userId },
      include: [{
        model: CartItem, as: 'items',
        include: [{
          model: Food, as: 'food',
          include: [{ model: require('../models').Restaurant, as: 'restaurant', attributes: ['id', 'name'] }],
          attributes: ['id', 'name', 'price', 'promo_price', 'image', 'is_available', 'stock'],
        }],
      }, { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'image'] }],
    });

    if (!cart) {
      cart = await Cart.create({ user_id: userId });
      cart = await Cart.findOne({
        where: { user_id: userId },
        include: [{ model: CartItem, as: 'items' }],
      });
    }

    const items = cart.items || [];
    const subtotal = items.reduce((sum, item) => {
      const price = item.food?.promo_price || item.food?.price || 0;
      return sum + price * item.quantity;
    }, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    return { cart, subtotal, totalItems };
  }

  async addItem(userId, { food_id, quantity = 1, notes }) {
    const food = await Food.findOne({ where: { id: food_id, is_available: true, deleted_at: null } });
    if (!food) {
      const err = new Error('Makanan tidak tersedia'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
    }
    if (food.stock < quantity) {
      const err = new Error(`Stok tidak mencukupi. Tersedia: ${food.stock}`);
      err.statusCode = 400; err.errorCode = 'ERR_STOCK_INSUFFICIENT'; throw err;
    }

    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
      cart = await Cart.create({ user_id: userId, restaurant_id: food.restaurant_id });
    } else if (cart.restaurant_id && cart.restaurant_id !== food.restaurant_id) {
      const err = new Error('Keranjang Anda sudah berisi menu dari restoran lain. Selesaikan pesanan atau kosongkan keranjang terlebih dahulu.');
      err.statusCode = 400; 
      err.errorCode = 'ERR_DIFFERENT_RESTAURANT'; 
      throw err;
    } else if (!cart.restaurant_id) {
      await cart.update({ restaurant_id: food.restaurant_id });
    }

    let item = await CartItem.findOne({ where: { cart_id: cart.id, food_id } });
    if (item) {
      const newQty = item.quantity + quantity;
      if (food.stock < newQty) {
        const err = new Error(`Stok tidak mencukupi. Tersedia: ${food.stock}`);
        err.statusCode = 400; err.errorCode = 'ERR_STOCK_INSUFFICIENT'; throw err;
      }
      await item.update({ quantity: newQty, notes: notes || item.notes });
    } else {
      item = await CartItem.create({ cart_id: cart.id, food_id, quantity, notes });
    }

    return this.getCart(userId);
  }

  async updateItem(userId, itemId, { quantity, notes }) {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) { const err = new Error('Keranjang tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }

    const item = await CartItem.findOne({ where: { id: itemId, cart_id: cart.id } });
    if (!item) { const err = new Error('Item tidak ditemukan di keranjang'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }

    if (quantity <= 0) {
      await item.destroy();
      // Clear restaurant if no more items
      const remaining = await CartItem.count({ where: { cart_id: cart.id } });
      if (remaining === 0) await cart.update({ restaurant_id: null });
    } else {
      const food = await Food.findByPk(item.food_id);
      if (food && food.stock < quantity) {
        const err = new Error(`Stok tidak mencukupi`); err.statusCode = 400; err.errorCode = 'ERR_STOCK_INSUFFICIENT'; throw err;
      }
      await item.update({ quantity, notes: notes !== undefined ? notes : item.notes });
    }

    return this.getCart(userId);
  }

  async removeItem(userId, itemId) {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) { const err = new Error('Keranjang tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }
    await CartItem.destroy({ where: { id: itemId, cart_id: cart.id } });
    const remaining = await CartItem.count({ where: { cart_id: cart.id } });
    if (remaining === 0) await cart.update({ restaurant_id: null });
    return this.getCart(userId);
  }

  async clearCart(userId) {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (cart) {
      await CartItem.destroy({ where: { cart_id: cart.id } });
      await cart.update({ restaurant_id: null });
    }
    return true;
  }
}

module.exports = new CartService();
