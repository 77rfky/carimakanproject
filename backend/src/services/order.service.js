const { sequelize, Order, OrderItem, OrderStatusHistory, Cart, CartItem, Food, UserAddress, Restaurant, Voucher } = require('../models');
const { calculateDeliveryFee, haversineDistance } = require('../utils/haversine');
const { generateOrderNumber } = require('../utils/generators');
const { emitToUser, emitToRestaurant, emitToOrder } = require('../config/socket');
const paymentService = require('./payment.service');
const emailService = require('./email.service');
const logger = require('../config/logger');

class OrderService {
  async checkout(userId, { address_id, notes, voucher_code }) {
    // Start a managed database transaction
    const t = await sequelize.transaction();

    try {
      // 1. Get user cart
      const cart = await Cart.findOne({
        where: { user_id: userId },
        include: [{
          model: CartItem, as: 'items',
          include: [{ model: Food, as: 'food' }],
        }],
        transaction: t,
      });

      if (!cart || !cart.items || cart.items.length === 0) {
        const err = new Error('Keranjang belanja kosong'); err.statusCode = 400; err.errorCode = 'ERR_VALIDATION'; throw err;
      }

      // 2. Get delivery address
      const address = await UserAddress.findOne({ where: { id: address_id, user_id: userId }, transaction: t });
      if (!address) {
        const err = new Error('Alamat pengiriman tidak valid'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err;
      }

      // 3. Get restaurant and calculate distance
      const restaurant = await Restaurant.findByPk(cart.restaurant_id, { transaction: t });
      const distanceKm = haversineDistance(
        address.latitude, address.longitude,
        restaurant.latitude, restaurant.longitude
      );

      // 4. Calculate prices and lock rows (FOR UPDATE) to prevent race conditions on stock
      let subtotal = 0;
      const orderItemsToCreate = [];
      const foodIds = cart.items.map(i => i.food_id);

      // LOCKING ROWS HERE
      const foods = await Food.findAll({
        where: { id: foodIds, deleted_at: null },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      const foodMap = foods.reduce((acc, f) => { acc[f.id] = f; return acc; }, {});

      for (const item of cart.items) {
        const food = foodMap[item.food_id];
        if (!food || !food.is_available || food.stock < item.quantity) {
          const err = new Error(`Stok ${food?.name || 'makanan'} tidak mencukupi (Tersedia: ${food?.stock || 0})`);
          err.statusCode = 400; err.errorCode = 'ERR_STOCK_INSUFFICIENT'; throw err;
        }

        const price = food.promo_price || food.price;
        const itemSubtotal = price * item.quantity;
        subtotal += itemSubtotal;

        // Decrease stock
        await food.update({ stock: food.stock - item.quantity, is_available: (food.stock - item.quantity) > 0 }, { transaction: t });

        orderItemsToCreate.push({
          food_id: food.id,
          food_name: food.name,
          food_image: food.image,
          food_price: price,
          quantity: item.quantity,
          subtotal: itemSubtotal,
          notes: item.notes,
        });
      }

      // 5. Calculate Fees
      let deliveryFee;
      try {
        deliveryFee = calculateDeliveryFee(distanceKm, subtotal);
      } catch (err) {
        err.statusCode = 400; err.errorCode = 'ERR_VALIDATION'; throw err;
      }

      const serviceFee = 2000;
      let discountAmount = 0;
      let voucherId = null;

      // 6. Handle Voucher (Simplified for now, will implement full voucher logic in voucher.service.js)
      if (voucher_code) {
        const voucher = await Voucher.findOne({ where: { code: voucher_code, is_active: true }, transaction: t });
        if (voucher) {
          // Placeholder for real validation
          if (subtotal >= voucher.min_purchase) {
            discountAmount = voucher.discount_type === 'nominal'
              ? voucher.discount_value
              : Math.min((subtotal * voucher.discount_value) / 100, voucher.max_discount || Infinity);
            voucherId = voucher.id;
          }
        }
      }

      const totalAmount = subtotal + deliveryFee + serviceFee - discountAmount;
      const orderNumber = generateOrderNumber();

      // 7. Create Order (Snapshot Address included)
      const order = await Order.create({
        order_number: orderNumber,
        user_id: userId,
        restaurant_id: restaurant.id,
        voucher_id: voucherId,
        recipient_name: address.recipient_name,
        recipient_phone: address.recipient_phone,
        full_address: address.full_address,
        province: address.province,
        city: address.city,
        district: address.district,
        postal_code: address.postal_code,
        latitude: address.latitude,
        longitude: address.longitude,
        subtotal,
        delivery_fee: deliveryFee,
        service_fee: serviceFee,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        delivery_distance: distanceKm,
        order_status: 'pending',
        notes: notes,
      }, { transaction: t });

      // 8. Create Order Items
      for (const item of orderItemsToCreate) {
        item.order_id = order.id;
      }
      await OrderItem.bulkCreate(orderItemsToCreate, { transaction: t });

      // 9. Initial Status History
      await OrderStatusHistory.create({
        order_id: order.id,
        status: 'pending',
        notes: 'Pesanan dibuat, menunggu pembayaran',
      }, { transaction: t });

      // 10. Clear Cart
      await CartItem.destroy({ where: { cart_id: cart.id }, transaction: t });
      await cart.update({ restaurant_id: null }, { transaction: t });

      // 11. Create Midtrans Payment
      const paymentData = await paymentService.createMidtransTransaction(order, orderItemsToCreate, {
        name: address.recipient_name,
        email: (await require('../models').User.findByPk(userId)).email,
        phone: address.recipient_phone,
      });

      await require('../models').Payment.create({
        order_id: order.id,
        transaction_id: paymentData.transaction_id,
        snap_token: paymentData.token,
        snap_redirect_url: paymentData.redirect_url,
        gross_amount: totalAmount,
        payment_status: 'pending',
      }, { transaction: t });

      // COMMIT TRANSACTION
      await t.commit();

      // 12. Async Notifications (Post-transaction)
      try {
        const user = await require('../models').User.findByPk(userId);
        await emailService.sendOrderConfirmationEmail(user, order);
        emitToUser(userId, 'order:new', { order_id: order.id, status: 'pending' });
        emitToRestaurant(restaurant.id, 'order:new_pending', { order_id: order.id });
      } catch (e) {
        logger.warn('Failed to send post-checkout notifications:', e.message);
      }

      return {
        order_id: order.id,
        order_number: order.order_number,
        total_amount: order.total_amount,
        snap_token: paymentData.token,
        snap_redirect_url: paymentData.redirect_url,
      };

    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  async updateOrderStatus(orderId, status, userId, notes = null) {
    const order = await Order.findByPk(orderId);
    if (!order) { const err = new Error('Pesanan tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }

    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready'],
      ready: ['delivering'],
      delivering: ['completed'],
      completed: [],
      cancelled: [],
    };

    if (!validTransitions[order.order_status].includes(status)) {
      const err = new Error(`Tidak dapat mengubah status dari ${order.order_status} ke ${status}`);
      err.statusCode = 400; err.errorCode = 'ERR_VALIDATION'; throw err;
    }

    const t = await sequelize.transaction();
    try {
      await order.update({ order_status: status }, { transaction: t });
      await OrderStatusHistory.create({
        order_id: order.id,
        status: status,
        notes: notes,
        created_by: userId,
      }, { transaction: t });

      if (status === 'cancelled') {
        // Restore stock
        const items = await OrderItem.findAll({ where: { order_id: order.id }, transaction: t });
        for (const item of items) {
          await Food.increment('stock', { by: item.quantity, where: { id: item.food_id }, transaction: t });
        }
      }

      await t.commit();

      // Emit real-time events
      emitToUser(order.user_id, 'order:status_updated', { order_id: order.id, status });
      emitToOrder(order.id, 'order:status_updated', { order_id: order.id, status });
      
      const user = await require('../models').User.findByPk(order.user_id);
      emailService.sendOrderStatusEmail(user, order, status).catch(e => logger.warn(e.message));

      return order;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = new OrderService();
